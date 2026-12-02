"""Run with a temporary signed-in account: unlinked, linked, or staff.

Uses the sandbox's existing auth session and leaves all school data unchanged.
"""
import argparse
import asyncio
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


async def check(mode):
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        await page.goto('http://localhost:8080/login', wait_until='networkidle')
        result = await page.evaluate('''async () => {
          const {supabase} = await import('/src/integrations/supabase/client.ts');
          const {data:{user}} = await supabase.auth.getUser();
          if (!user) throw Error('A temporary signed-in account is required');
          const fees = await supabase.from('fee_requirements').select('id,is_active');
          const terms = await supabase.from('academic_terms').select('id');
          if (fees.error || terms.error) throw fees.error || terms.error;
          return {fees:fees.data.length, inactive:fees.data.filter(f=>!f.is_active).length, terms:terms.data.length};
        }''')
        if mode == 'unlinked':
            assert result['fees'] == 0, 'Unlinked accounts must not read fee requirements'
            assert result['terms'] == 0, 'Unlinked accounts must not read academic terms'
        else:
            assert result['fees'] > 0, 'Verified accounts retain fee access'
            assert result['terms'] > 0, 'Verified accounts retain term history access'
            if mode == 'linked':
                assert result['inactive'] == 0, 'Linked students see active requirements only'
            if mode == 'staff':
                await page.goto('http://localhost:8080/admin/settings', wait_until='networkidle')
                await page.get_by_role('heading', name='Settings', exact=True).wait_for()
                await page.get_by_text('Term 3 2026', exact=False).first.wait_for()
        print(f'{mode} access checks passed: {result}')
        await browser.close()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('mode', choices=['unlinked', 'linked', 'staff'])
    asyncio.run(check(parser.parse_args().mode))