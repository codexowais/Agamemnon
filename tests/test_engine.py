import asyncio
from pathlib import Path

from aga.engine import Engine
from aga.tools import Toolset


class Model:
    def __init__(self, messages):
        self.messages = iter(messages)

    async def chat(self, history, tools):
        return next(self.messages)


def call(name, arguments):
    return {"role": "assistant", "content": "", "tool_calls": [{"function": {"name": name, "arguments": arguments}}]}


def test_changes_wait_for_approval_and_resume(tmp_path):
    async def run():
        model = Model([call('open_app', {'app': 'notepad'}), {'role': 'assistant', 'content': 'Opened.'}])
        actions = []
        tools = Toolset([tmp_path], desktop=lambda n, a: actions.append(n) or 'Launched')
        engine = Engine(model, tools)
        session = engine.new_session()
        result = await engine.message(session.id, 'open notepad')
        assert result['state'] == 'approval'
        assert actions == []
        approval = result['pending']['id']
        result = await engine.approve(session.id, approval, True)
        assert actions == ['open_app']
        assert result['state'] == 'idle'
        try:
            await engine.approve(session.id, approval, True)
            assert False, 'Approval replay accepted'
        except ValueError:
            pass
    asyncio.run(run())


def test_cancel_invalidates_pending_action(tmp_path):
    async def run():
        engine = Engine(Model([call('open_app', {'app': 'notepad'})]), Toolset([tmp_path]))
        session = engine.new_session()
        result = await engine.message(session.id, 'open notepad')
        engine.cancel(session.id)
        try:
            await engine.approve(session.id, result['pending']['id'], True)
            assert False
        except ValueError:
            pass
    asyncio.run(run())


def test_read_is_confined_to_allowed_roots(tmp_path):
    root = tmp_path / 'allowed'
    root.mkdir()
    outside = tmp_path / 'secret.txt'
    outside.write_text('secret')
    inside = root / 'note.txt'
    inside.write_text('hello')
    tools = Toolset([root])
    assert tools.execute('read_file', {'path': str(inside)}) == 'hello'
    for path in (str(outside), str(root / '..' / 'secret.txt')):
        try:
            tools.execute('read_file', {'path': path})
            assert False
        except ValueError:
            pass


def test_unknown_tools_and_invalid_arguments_rejected(tmp_path):
    tools = Toolset([tmp_path])
    for name, args in [('shell', {'command': 'whoami'}), ('open_app', {'app': 'cmd.exe'}), ('scroll', {'amount': 99999}), ('type_text', {'text': 'hello'}), ('press_key', {'key':'enter'})]:
        try:
            tools.validate(name, args)
            assert False
        except ValueError:
            pass


def test_cancel_during_inference_discards_late_actions(tmp_path):
    async def run():
        entered, release = asyncio.Event(), asyncio.Event()
        class Slow:
            async def chat(self, history, tools):
                entered.set()
                await release.wait()
                return call('open_app', {'app': 'notepad'})
        engine = Engine(Slow(), Toolset([tmp_path]))
        session = engine.new_session()
        task = asyncio.create_task(engine.message(session.id, 'open notepad'))
        await entered.wait()
        engine.cancel(session.id)
        release.set()
        result = await task
        assert result['state'] == 'idle'
        assert result['pending'] is None
        assert session.queue == []
    asyncio.run(run())


def test_decline_never_executes_desktop_action(tmp_path):
    async def run():
        def forbidden(name, args):
            raise AssertionError('Desktop execution must not occur')
        engine = Engine(Model([call('open_app', {'app':'notepad'}), {'role':'assistant','content':'Okay, cancelled.'}]), Toolset([tmp_path], desktop=forbidden))
        session = engine.new_session()
        result = await engine.message(session.id, 'open notepad')
        result = await engine.approve(session.id, result['pending']['id'], False)
        assert result['state'] == 'idle'
        assert session.history[3]['content'] == '{"denied": true}'
    asyncio.run(run())


def test_search_excludes_hidden_and_escaped_files(tmp_path):
    (tmp_path / 'invoice.txt').write_text('public')
    (tmp_path / '.invoice.txt').write_text('private')
    (tmp_path / 'invoice.exe').write_text('binary')
    result = Toolset([tmp_path]).execute('search_files', {'query':'invoice'})
    assert [Path(f['path']).name for f in result['files']] == ['invoice.txt']


def test_malformed_model_request_has_visible_error(tmp_path):
    async def run():
        engine = Engine(Model([{'role':'assistant','tool_calls':[{'function':{}}]}]), Toolset([tmp_path]))
        session = engine.new_session()
        result = await engine.message(session.id, 'hello')
        assert result['state'] == 'error'
        assert result['pending'] is None
        assert 'Malformed' in result['events'][-1]['text']
    asyncio.run(run())


def test_internal_model_thinking_is_not_shown_as_reply(tmp_path):
    async def run():
        engine = Engine(Model([{'role':'assistant','content':'internal deliberation</think>\nHello, I am Aga.'}]), Toolset([tmp_path]))
        session = engine.new_session()
        result = await engine.message(session.id, 'hello')
        assert result['events'][-1]['text'] == 'Hello, I am Aga.'
    asyncio.run(run())


def test_step_limit_cannot_carry_action_into_next_request(tmp_path):
    async def run():
        messages = [call('list_windows', {}) for _ in range(9)]
        messages += [call('open_app', {'app':'notepad'}), {'role':'assistant','content':'Hello.'}]
        engine = Engine(Model(messages), Toolset([tmp_path], desktop=lambda n,a: []))
        session = engine.new_session()
        first = await engine.message(session.id, 'do a long task')
        assert first['state'] == 'idle'
        assert session.queue == []
        second = await engine.message(session.id, 'hello')
        assert second['pending'] is None
        assert second['events'][-1]['text'] == 'Hello.'
    asyncio.run(run())
