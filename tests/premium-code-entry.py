import asyncio
from pathlib import Path
from playwright.async_api import async_playwright, expect

async def check(browser, viewport):
    page = await browser.new_page(viewport=viewport)
    errors, calls = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    async def endpoint(route):
        calls.append(route.request.url)
        await route.fulfill(status=403, content_type='application/json', body='{"success":false,"error":"payment_verification_unavailable"}')
    await page.route('**/functions/v1/send-otp', endpoint)
    await page.route('**/functions/v1/verify-otp', endpoint)
    try:
        await page.goto('http://localhost:8080/premium', wait_until='domcontentloaded')
        await expect(page.get_by_role('img', name='Payment QR Code', exact=True)).to_be_visible()
        await page.get_by_label('Your Email', exact=True).fill('test@example.invalid')
        await expect(page.get_by_role('button', name='Awaiting Verified Payment', exact=True)).to_be_disabled()
        await expect(page.get_by_role('status').filter(has_text='Payment confirmation is not connected yet.')).to_be_visible()
        await page.reload(wait_until='domcontentloaded')
        await expect(page.get_by_role('button', name='Awaiting Verified Payment', exact=True)).to_be_disabled()
        # Restore an old unfinished entry: it must not enable unpaid redemption.
        await page.evaluate("""() => history.replaceState({...history.state, usr: {verification: {email: 'test@example.invalid', code: '012'}}}, '')""")
        await page.reload(wait_until='domcontentloaded')
        code = page.get_by_label('6-Digit Code', exact=True)
        await expect(code).to_have_value('012')
        await code.press_sequentially('345')
        await expect(code).to_have_value('012345')
        await expect(page.get_by_role('button', name='Verify Code', exact=True)).to_be_disabled()
        await page.reload(wait_until='domcontentloaded')
        await expect(code).to_have_value('012345')
        await page.get_by_role('button', name='Use a different email', exact=True).click()
        await expect(page.get_by_role('button', name='Awaiting Verified Payment', exact=True)).to_be_disabled()
        await expect(page.get_by_role('button', name='Ads Not Connected', exact=True)).to_be_disabled()
        await expect(page.get_by_label('Access Code', exact=True)).to_have_count(0)
        assert not calls, 'Unverified payment must not send or redeem an OTP'
        assert not errors, errors
        print('PASS', viewport, 'unpaid sending blocked; old six-digit state preserved but redemption disabled')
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
