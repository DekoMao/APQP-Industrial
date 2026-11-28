"""Fluxos de aceite complementares usando exclusivamente os controles da aplicação."""
from playwright.sync_api import expect


def verificar_ciclo(page):
    nav = page.get_by_role("navigation")

    def abrir(label):
        nav.get_by_role("link", name=label, exact=True).click()

    def gravar(kind, data):
        form = page.locator(f'form[data-kind="{kind}"]')
        form.locator("..").locator("summary").click()
        for key, value in data.items():
            field = form.locator(f'[name="{key}"]')
            if field.evaluate("el => el.tagName") == "SELECT":
                if value is None:
                    field.select_option(index=1)
                else:
                    field.select_option(value)
            else:
                field.fill(value)
        form.get_by_role("button").click()
        expect(form).not_to_be_visible()
        expect(page.get_by_role("alert")).to_contain_text("registrada")

    abrir("Evidências e ações")
    gravar("evidence", dict(key="DIM", revision="A", title="Dimensional", url="https://example.org/teste/rev-a"))
    abrir("Matriz e impacto")
    expect(page.locator("main")).to_contain_text("Sem controle")
    expect(page.locator("main")).to_contain_text("PF-20.1")
    gravar("impact", dict(target=None, doc=None, note="Dados PFMEA e plano examinados"))
    abrir("Gates")
    page.locator(".gate").first.get_by_role("button",name="Revisar gate").click()
    gate = page.locator('form[data-kind="gate"]')
    for key, value in dict(ref="ATA A", note="Reter para medição",owner="QE",due="2026-12-01",criterion="Medir posição").items():
        gate.locator(f'[name="{key}"]').fill(value)
    gate.locator("[name=doc]").select_option(index=1)
    gate.locator("[name=efficacy]").select_option("sim")
    gate.get_by_role("button").click()
    expect(gate).not_to_be_visible()
    abrir("Evidências e ações")
    gravar("execute", dict(target=None,doc=None,note="Executado"))
    gravar("verify", dict(target=None,result="eficaz",doc=None,note="Verificado"))
    expect(page.locator("main")).to_contain_text("Encerrada")
    abrir("PPAP")
    gravar("element",dict(key="D1",title="Dimensional",applicable="sim",code="2.6",doc=None))
    gravar("submit",dict(note="Primeira submissão"))
    gravar("verdict",dict(target=None,result="devolvido",note="Detalhar documento",doc=None))
    gravar("element",dict(key="D1",title="Dimensional revisado",applicable="sim",code="2.6",doc=None))
    gravar("submit",dict(note="Segunda submissão"))
    expect(page.locator("main")).to_contain_text("Alterado")
    abrir("Safe Launch")
    gravar("launch",dict(trace=None,method="Inspeção reforçada",owner="QE",criterion="Um lote conforme",minimum="1"))
    gravar("lot",dict(target=None,batch="L01",result="desvio",note="Furo deslocado",doc=None,
                      containment="Segregar L01",disposition="Revisar PF-20.1 e PC-20.1"))
    gravar("lot",dict(target=None,batch="L02",result="conforme",note="Posição aceita",doc=None))
    gravar("exitLaunch",dict(target=None,note="Critério atendido",lesson="Inspecionar dispositivo",doc=None))
    page.reload()
    expect(page.locator("main")).to_contain_text("Inspecionar dispositivo")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
