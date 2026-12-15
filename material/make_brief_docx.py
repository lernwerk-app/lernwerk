# Briefpapier als Word-Vorlage: Kopf und Fuß als Bild (aus make_extras.mjs), Text frei schreibbar
# Aufruf: python3 material/make_brief_docx.py   (vorher: node material/make_extras.mjs)
import os, docx
from docx.shared import Mm, Pt
d = docx.Document()
here = os.path.dirname(os.path.abspath(__file__))
s = d.sections[0]
s.page_width, s.page_height = Mm(210), Mm(297)
s.left_margin = s.right_margin = Mm(20)
s.top_margin, s.bottom_margin = Mm(45), Mm(35)
s.header_distance, s.footer_distance = Mm(12), Mm(10)
s.header.paragraphs[0].add_run().add_picture(os.path.join(here, 'build/brief-kopf.png'), width=Mm(170))
s.footer.paragraphs[0].add_run().add_picture(os.path.join(here, 'build/brief-fuss.png'), width=Mm(170))
st = d.styles['Normal']; st.font.name = 'Arial'; st.font.size = Pt(11)
for t in ['Pforzheim, den __.__.2026', '', 'Betreff: ', '', 'Liebe/r …,', '', 'Hier steht dein Text.', '', 'Viele Grüße', '', 'Denys Hlahazin']:
    d.add_paragraph(t)
d.save(os.path.join(here, 'briefpapier.docx'))
print('fertig: material/briefpapier.docx')
