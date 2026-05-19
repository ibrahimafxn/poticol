from __future__ import annotations

import subprocess
from pathlib import Path
from xml.sax.saxutils import escape


ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
FODP_PATH = DOCS / "deck-ministre-doniso-powerpoint.fodp"
PPTX_PATH = DOCS / "deck-ministre-doniso-powerpoint.pptx"


SLIDES = [
    {
        "title": "Doniso",
        "subtitle": "Plateforme de pilotage d'etablissement scolaire et de qualite des donnees de terrain",
        "bullets": [
            "Proposition de pilote institutionnel",
            "Alignement avec la digitalisation de l'education en Cote d'Ivoire",
            "ADAMA SYSTEMS",
        ],
    },
    {
        "title": "Le probleme",
        "subtitle": "Des donnees essentielles existent, mais restent souvent dispersees, incompletes ou peu exploitables",
        "bullets": [
            "Gestion ecole-famille encore peu structuree",
            "Suivi local souvent fragmente",
            "Remontees heterogenes",
            "Decision parfois ralentie par le manque de visibilite terrain",
        ],
    },
    {
        "title": "Notre reponse",
        "subtitle": "Une brique de terrain qui structure la gestion quotidienne et ameliore la qualite de l'information",
        "bullets": [
            "Eleves, sections, inscriptions",
            "Presences et pointage",
            "Communication ecole-famille",
            "Suivi pedagogique",
            "Securite, sante, consentements",
            "Fiche etablissement et reporting",
        ],
    },
    {
        "title": "Positionnement institutionnel",
        "subtitle": "Complementaire au SIGE, non concurrent",
        "bullets": [
            "Couche etablissement",
            "Collecte structuree",
            "Amelioration de la qualite des donnees",
            "Preparation des remontees",
            "Support de supervision intermediaire",
        ],
    },
    {
        "title": "Valeur pour l'etablissement",
        "subtitle": "Ce que voient la direction, les enseignants et les familles",
        "bullets": [
            "Effectifs et sections",
            "Assiduite et alertes",
            "Sante et situations sensibles",
            "Messagerie et notifications",
            "Bulletins, evaluations, emploi du temps",
            "Vision claire de la completude administrative",
        ],
    },
    {
        "title": "Valeur pour l'institution",
        "subtitle": "Une lecture plus structuree du terrain, ecole par ecole puis zone par zone",
        "bullets": [
            "Supervision multi-ecoles",
            "Lecture inspection",
            "Agregation type DRENA",
            "Suivi des fiches incompletes",
            "Suivi des agrements et codes administratifs",
            "Preparation d'exports institutionnels",
        ],
    },
    {
        "title": "Maturite de la solution",
        "subtitle": "Une base deja operationnelle, pas une simple intention",
        "bullets": [
            "Modules metier deja disponibles",
            "Console direction et console de supervision",
            "Export STATMEN",
            "Fiche etablissement",
            "Vue des locaux",
            "Base logicielle stable",
        ],
    },
    {
        "title": "Securite et conformite",
        "subtitle": "La protection des donnees des eleves est une exigence centrale",
        "bullets": [
            "Authentification par roles",
            "Journalisation et audit",
            "Chiffrement",
            "Gestion des consentements",
            "Regles de conservation",
            "Export controle",
        ],
    },
    {
        "title": "Proposition de pilote",
        "subtitle": "Commencer sur un perimetre limite, mesurable et reversible",
        "bullets": [
            "5 a 20 etablissements",
            "1 zone pilote",
            "3 a 6 mois",
            "Utilisateurs: direction, enseignants, administration",
            "Indicateurs de completude, usage et qualite des exports",
        ],
    },
    {
        "title": "Ce que nous sollicitons",
        "subtitle": "Un cadre de travail pour experimenter la valeur du dispositif",
        "bullets": [
            "Validation de principe pour un pilote",
            "Designation d'un point focal metier",
            "Designation d'un point focal technique",
            "Choix du perimetre pilote",
            "Atelier technique de cadrage",
        ],
    },
    {
        "title": "Conclusion",
        "subtitle": "Commencer petit, mesurer vite, decider sur preuve",
        "bullets": [
            "Brique de terrain",
            "Donnee plus propre",
            "Supervision plus lisible",
            "Pilote compatible avec la gouvernance nationale",
        ],
    },
]


def paragraph(text: str) -> str:
    return f"<text:p>{escape(text)}</text:p>"


def list_xml(items: list[str]) -> str:
    rows = []
    for item in items:
        rows.append(f"<text:list-item>{paragraph(item)}</text:list-item>")
    return "<text:list>" + "".join(rows) + "</text:list>"


def slide_page(index: int, title: str, subtitle: str, bullets: list[str]) -> str:
    title_xml = paragraph(title)
    subtitle_xml = paragraph(subtitle)
    body_xml = list_xml(bullets)

    return f"""
      <draw:page draw:name="page{index}" draw:style-name="dp1" draw:master-page-name="Default" presentation:presentation-page-layout-name="Default">
        <draw:frame presentation:class="title" svg:x="1.8cm" svg:y="1.3cm" svg:width="24.4cm" svg:height="2.4cm">
          <draw:text-box>{title_xml}</draw:text-box>
        </draw:frame>
        <draw:frame presentation:class="subtitle" svg:x="1.8cm" svg:y="4.0cm" svg:width="24.4cm" svg:height="2.1cm">
          <draw:text-box>{subtitle_xml}</draw:text-box>
        </draw:frame>
        <draw:frame presentation:class="outline" svg:x="1.9cm" svg:y="6.4cm" svg:width="23.8cm" svg:height="10.2cm">
          <draw:text-box>{body_xml}</draw:text-box>
        </draw:frame>
        <draw:frame presentation:class="notes" svg:x="1.8cm" svg:y="18.1cm" svg:width="24.4cm" svg:height="0.9cm">
          <draw:text-box>{paragraph("Doniso • Pilote institutionnel")}</draw:text-box>
        </draw:frame>
      </draw:page>"""


def build_fodp() -> str:
    pages = "\n".join(
        slide_page(i + 1, slide["title"], slide["subtitle"], slide["bullets"])
        for i, slide in enumerate(SLIDES)
    )

    return f"""<?xml version="1.0" encoding="UTF-8"?>
<office:document
  xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"
  xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0"
  xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0"
  xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0"
  xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0"
  xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"
  office:version="1.3"
  office:mimetype="application/vnd.oasis.opendocument.presentation">
  <office:automatic-styles>
    <style:style style:name="dp1" style:family="drawing-page"/>
    <style:style style:name="gr1" style:family="graphic"/>
    <style:page-layout style:name="pm1">
      <style:page-layout-properties presentation:display-footer="true" presentation:display-page-number="false" presentation:display-date-time="false"/>
    </style:page-layout>
    <style:style style:name="Default" style:family="presentation-page-layout"/>
  </office:automatic-styles>
  <office:master-styles>
    <style:master-page style:name="Default" style:page-layout-name="pm1"/>
  </office:master-styles>
  <office:body>
    <office:presentation>
{pages}
    </office:presentation>
  </office:body>
</office:document>
"""


def main() -> None:
    DOCS.mkdir(parents=True, exist_ok=True)
    FODP_PATH.write_text(build_fodp(), encoding="utf-8")
    subprocess.run(
        [
            "libreoffice",
            "--headless",
            "--convert-to",
            "pptx",
            "--outdir",
            str(DOCS),
            str(FODP_PATH),
        ],
        check=True,
    )
    print(f"Generated: {PPTX_PATH}")


if __name__ == "__main__":
    main()
