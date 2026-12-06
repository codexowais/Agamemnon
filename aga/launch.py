import argparse
import os
import socket
import threading
import webbrowser

import uvicorn

from aga.server import create_app, local_token, DATA


def main():
    parser = argparse.ArgumentParser(description='Agamemnon local assistant')
    parser.add_argument('--lan', action='store_true', help='Enable HTTPS access on the local network')
    parser.add_argument('--port', type=int, default=8765)
    parser.add_argument('--no-browser', action='store_true')
    args = parser.parse_args()
    if not 1024 <= args.port <= 65535:
        parser.error('Port must be between 1024 and 65535')
    token = local_token()
    with socket.socket() as probe:
        if probe.connect_ex(('127.0.0.1', args.port)) == 0:
            if not args.lan:
                import httpx
                try:
                    response = httpx.get(f'http://127.0.0.1:{args.port}/api/status', headers={'Authorization': 'Bearer ' + token}, timeout=3, trust_env=False)
                    if response.is_success and response.json().get('name') == 'Agamemnon':
                        url = f'http://127.0.0.1:{args.port}/#token={token}'
                        print(f'Aga is already running at http://127.0.0.1:{args.port}')
                        if not args.no_browser:
                            webbrowser.open(url)
                        return
                except (httpx.HTTPError, ValueError):
                    pass
            parser.error('Port is already in use. Stop the current Aga server with ./stop.ps1 or choose --port 8766.')
    options = {}
    host, protocol = '127.0.0.1', 'http'
    if args.lan:
        from aga.certificates import create_certificates
        addresses = sorted({info[4][0] for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET) if not info[4][0].startswith('127.')})
        if not addresses:
            parser.error('No local network address found. Connect to Wi-Fi first.')
        certificate, key, ca = create_certificates(DATA / 'certificates', addresses)
        options = {'ssl_certfile': str(certificate), 'ssl_keyfile': str(key)}
        host, protocol = '0.0.0.0', 'https'
        print('\nPhone access (same Wi-Fi):')
        for address in addresses:
            print(f'  https://{address}:{args.port}')
        print(f'Trust this PUBLIC certificate on the phone: {ca}')
        print('Never share the .pem key files. See README.md for certificate instructions.')
    url = f'{protocol}://127.0.0.1:{args.port}'
    print(f'\nAGAMEMNON / AGA\nDesktop: {url}\nPairing token: {token}\nKeep this terminal open. Ctrl+C stops Aga.\n', flush=True)
    if not args.no_browser:
        threading.Timer(1.5, lambda: webbrowser.open(url + '/#token=' + token)).start()
    pid_file = DATA / 'server.pid'
    pid_file.write_text(str(os.getpid()), encoding='utf-8')
    try:
        uvicorn.run(create_app(token=token), host=host, port=args.port, access_log=False, **options)
    finally:
        if pid_file.exists() and pid_file.read_text(encoding='utf-8') == str(os.getpid()):
            pid_file.unlink()


if __name__ == '__main__':
    main()
