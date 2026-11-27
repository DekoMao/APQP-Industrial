"""Ensaio Playwright da tela de cronograma. Executar contra uma instância de teste."""
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"))
    for case in sys.argv[1:]:
        url, sizes = case.split(",")
        for width in map(int, sizes.split("+")):
            context = browser.new_context(viewport={"width": width, "height": 844})
            page = context.new_page()
            page.goto(url)
            page.get_by_role("button", name="Abrir cronograma da peça").click()
            expect(page.get_by_role("status")).to_have_text("52 de 52 atividades")
            if os.getenv("APQP_CAPTURAS"):
                captures = Path(os.environ["APQP_CAPTURAS"])
                captures.mkdir(parents=True, exist_ok=True)
                mode = "navegador" if page.locator("#mode").inner_text() == "Neste navegador" else "sql"
                page.screenshot(path=captures / f"cronograma-{mode}-{width}.png")
            search = page.locator("#sched-search")
            search.fill("PFMEA")
            for mode in ["Tabela", "Cartões", "Gantt"]:
                page.get_by_role("button", name=mode, exact=True).click()
                expect(page.get_by_role("status")).to_have_text("1 de 52 atividades")
            expect(page.locator(".sc-track svg rect")).to_have_count(1)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.get_by_role("button", name="3.5 PFMEA").click()
            expect(page.get_by_label("Início planejado (opcional)")).to_be_disabled()
            page.get_by_role("button", name="Criar cópia editável").click()
            start = page.get_by_label("Início planejado (opcional)")
            expect(start).to_be_enabled()
            start.fill("2026-11-07")
            page.get_by_role("button", name="Salvar revisão").click()
            expect(search).to_have_value("PFMEA")
            expect(page.locator("#sched-body")).to_contain_text("07/11/2026")
            page.get_by_role("link", name="Histórico",exact=True).click()
            page.locator("summary").filter(has_text="Gate B-0").click()
            page.get_by_role("button",name="Ver dossiê desta decisão").click()
            historic = page.url
            page.get_by_role("navigation").get_by_role("link",name="Gates").click()
            page.locator(".gate").nth(2).get_by_role("button",name="Ver dossiê").click()
            expect(page.get_by_role("heading",level=1)).to_contain_text("B-2")
            page.go_back()
            page.go_back()
            expect(page.locator(".eyebrow")).to_contain_text("Dossiê histórico")
            expect(page).to_have_url(historic)
            page.reload()
            expect(page.get_by_role("heading",level=1)).to_contain_text("B-0")
            print(f"OK {url} {width}px: filtro, três vistas, cópia, gravação, Voltar, recarga")
            context.close()
    browser.close()
