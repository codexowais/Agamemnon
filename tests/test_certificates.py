import ipaddress

from cryptography import x509

from aga.certificates import create_certificates


def test_lan_certificate_matches_ip_and_preserves_trusted_ca(tmp_path):
    server, key, ca = create_certificates(tmp_path, ['192.168.1.20'])
    original_ca = ca.read_bytes()
    certificate = x509.load_pem_x509_certificate(server.read_bytes())
    names = certificate.extensions.get_extension_for_class(x509.SubjectAlternativeName).value
    assert ipaddress.ip_address('192.168.1.20') in names.get_values_for_type(x509.IPAddress)
    assert 'localhost' in names.get_values_for_type(x509.DNSName)
    assert key.exists()
    create_certificates(tmp_path, ['192.168.1.21'])
    assert ca.read_bytes() == original_ca
