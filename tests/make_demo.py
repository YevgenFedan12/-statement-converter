# Realistic-looking sample statement (fictional bank and person) for the site's "Try a sample" button and launch media.
import json
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
T = [  # (day, description, second line or None, amount)
 (1,"RENT PAYMENT - OAK STREET PROPERTIES",None,-1650.00),(2,"WHOLE FOODS MARKET #10234",None,-87.42),
 (3,"SHELL OIL 57444128",None,-45.10),(3,"STARBUCKS STORE 12345",None,-6.75),
 (4,"ZELLE PAYMENT FROM JORDAN SMITH","CONF# 8XK2QW71",60.00),(5,"NETFLIX.COM",None,-15.49),
 (6,"AMAZON MKTPL*2K4LM81",None,-34.99),(7,"CITY WATER & POWER","AUTOPAY ACCT 4471",-92.31),
 (9,"TRADER JOE'S #552",None,-54.12),(10,"ATM WITHDRAWAL 1ST AVE BRANCH",None,-100.00),
 (11,"UBER *TRIP HELP.UBER.COM",None,-18.40),(13,"CHECK #1042",None,-250.00),
 (14,"VERIZON WIRELESS PAYMENT",None,-75.00),(15,"DIRECT DEP ACME CORP PAYROLL","PPD ID 9876543210",2450.00),
 (16,"TRANSFER TO SAVINGS XXXX8812",None,-300.00),(17,"GEICO AUTO INSURANCE",None,-128.50),
 (18,"CVS/PHARMACY #0421",None,-17.36),(19,"SPOTIFY USA",None,-11.99),(20,"WHOLE FOODS MARKET #10234",None,-63.18),
 (21,"REFUND AMAZON MKTPL*7HG21",None,23.99),(22,"PLANET FITNESS CLUB FEES",None,-24.99),
 (23,"SHELL OIL 57444128",None,-41.85),(24,"DOORDASH*THAI GARDEN",None,-32.60),(25,"HOME DEPOT #6612",None,-146.27),
 (27,"VENMO CASHOUT",None,85.00),(28,"COMCAST INTERNET","AUTOPAY ACCT 0091",-79.99),
 (29,"TRADER JOE'S #552",None,-48.73),(30,"DIRECT DEP ACME CORP PAYROLL","PPD ID 9876543210",2450.00),
 (31,"INTEREST PAYMENT",None,1.12),(31,"MONTHLY SERVICE FEE WAIVED",None,None),
]
c = canvas.Canvas("site/sample/sample-statement.pdf", pagesize=letter); c.setTitle("Sample bank statement (fictional)")
f = lambda v: f"{v:,.2f}"
c.setFont("Helvetica-Bold", 13); c.drawString(40, 760, "Example Community Bank")
c.setFont("Helvetica", 9)
c.drawString(40, 746, "SAMPLE STATEMENT - fictional data for demonstration")
c.drawString(40, 728, "Alex Example  ·  Everyday Checking  ·  Account ending 4321")
c.drawString(40, 716, "Statement period: 03/01/2026 - 03/31/2026")
bal = 3142.55; ins = sum(a for *_, a in T if a and a > 0); outs = -sum(a for *_, a in T if a and a < 0)
c.drawString(400, 728, f"Beginning balance  ${f(bal)}"); c.drawString(400, 716, f"Deposits  +${f(ins)}"); c.drawString(400, 704, f"Withdrawals  -${f(outs)}")
c.drawString(400, 692, f"Ending balance  ${f(bal + ins - outs)}")
y = 660; c.setFont("Helvetica-Bold", 9)
for x, t in [(40, "Date"), (90, "Description")]: c.drawString(x, y, t)
for x, t in [(420, "Withdrawals"), (490, "Deposits"), (565, "Balance")]: c.drawRightString(x, y, t)
c.setFont("Helvetica", 9); y -= 14
c.drawString(90, y, "Beginning balance"); c.drawRightString(565, y, f(bal)); y -= 14
exp = []
for d, desc, l2, a in T:
    c.drawString(40, y, f"03/{d:02d}"); c.drawString(90, y, desc)
    if a is None: y -= 14; continue
    bal = round(bal + a, 2); c.drawRightString(420 if a < 0 else 490, y, f(abs(a))); c.drawRightString(565, y, f(bal))
    full = desc
    if l2: y -= 11; c.drawString(90, y, l2); full += " " + l2
    exp.append({"date": f"2026-03-{d:02d}", "description": full, "amount": a, "balance": bal}); y -= 14
c.drawString(90, y - 4, "Ending balance"); c.drawRightString(565, y - 4, f(bal))
c.save(); json.dump(exp, open("tests/sample_expected.json", "w"), indent=1); print(len(exp), "rows, end", bal)
