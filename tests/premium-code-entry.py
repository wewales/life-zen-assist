import asyncio
import json
from pathlib import Path
from playwright.async_api import async_playwright, expect

async def check(browser, viewport):
    page = await browser.new_page(viewport=viewport)
    errors = []
    calls = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    async def endpoint(route):
        if route.request.method == 'OPTIONS':
            await route.fulfill(status=200, headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type'}, body='ok')
            return
        calls.append(route.request.url)
        data = {'success':True} if route.request.url.endswith('/send-otp') else {'success':False, 'error':'invalid_code'}
        await route.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin':'*'}, body=json.dumps(data))
    await page.route('**/functions/v1/send-otp', endpoint)
    await page.route('**/functions/v1/verify-otp', endpoint)
    try:
        await page.goto('http://localhost:8080/premium', wait_until='domcontentloaded')
        await page.get_by_label('Your Email', exact=True).fill('test@example.invalid')
        await page.get_by_role('button', name='Send Code', exact=True).click()
        code = page.get_by_label('6-Digit Code', exact=True)
        await expect(code).to_be_visible()
        for partial in ['0','01','012']:
            await code.press_sequentially(partial[-1])
            await expect(code).to_have_value(partial)
        await expect(page.get_by_role('button', name='Verify Code', exact=True)).to_be_disabled()
        await page.reload(wait_until='domcontentloaded')
        await expect(code).to_have_value('012')
        for partial in ['0123','01234','012345']:
            await code.press_sequentially(partial[-1])
            await expect(code).to_have_value(partial)
        await expect(page.get_by_role('button', name='Verify Code', exact=True)).to_be_enabled()
        assert len(calls) == 1, 'Typing must not send or verify a code'
        await page.get_by_role('button', name='Verify Code', exact=True).click()
        await expect(page.get_by_text('Verification Failed', exact=True)).to_be_visible()
        await expect(code).to_have_value('012345')
        await expect(page.get_by_role('heading', name='Enter Your Code', exact=True)).to_be_visible()
        await code.fill('654321')
        await expect(code).to_have_value('654321')
        await page.reload(wait_until='domcontentloaded')
        await expect(code).to_have_value('654321')
        await page.get_by_role('button', name='Use a different email', exact=True).click()
        await expect(page.get_by_label('Your Email', exact=True)).to_have_value('test@example.invalid')
        await page.reload(wait_until='domcontentloaded')
        await expect(page.get_by_role('button', name='Send Code', exact=True)).to_be_visible()
        assert not errors, errors
        print('PASS', viewport, 'six digits, leading zero, reload recovery, paste, invalid-code retry, explicit reset')
    except Exception:
        print('FAILED at', page.url)
        print(await page.locator('body').aria_snapshot())
        await page.screenshot(path=str(Path(__file__).parent / 'failure.png'))
        raise
    finally:
        await page.close()

async def main():
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        await check(browser, {'width':1280,'height':1800})
        await check(browser, {'width':384,'height':624})
        await browser.close()

asyncio.run(main())
