#!/usr/bin/awk -f
# generate_pages.awk
# Usage:
#   awk -f generate_pages.awk etudiants.csv
#
# Input CSV format (separator ';'):
#   id;prenom;nom;email;groupe

BEGIN {
  FS = ";"
  OFS = ";"

  outdir = "output"
  # Crée le dossier de sortie (si inexistant)
  system("mkdir -p " outdir)

}

# Skip empty lines
NF == 0 { next }

# Skip header line (case-insensitive on first field)
NR == 1 {
  # Si la première colonne ressemble à "id", on saute l'entête
  f = tolower($1)
  if (f == "id") next
}

{
  id     = $1
  prenom = $2
  nom    = $3
  email  = $4
  groupe = $5

  # Normaliser un nom de fichier safe
  safe_prenom = prenom
  safe_nom    = nom
  gsub(/[^A-Za-z0-9_-]/, "", safe_prenom)
  gsub(/[^A-Za-z0-9_-]/, "", safe_nom)

  filename = outdir "/" id "_" safe_prenom "_" safe_nom ".html"

  # Écriture du HTML
  print "<!doctype html>"                                 > filename
  print "<html lang=\"fr\">"                              >> filename
  print "<head>"                                          >> filename
  print "  <meta charset=\"utf-8\" />"                    >> filename
  print "  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />" >> filename
  print "  <title>Fiche étudiant — " prenom " " nom "</title>" >> filename
  print "  <style>"                                       >> filename
  print "    body{font-family:system-ui,Arial,sans-serif;max-width:780px;margin:40px auto;padding:0 16px;}" >> filename
  print "    .card{border:1px solid #ddd;border-radius:12px;padding:16px;}" >> filename
  print "    h1{margin:0 0 8px;}"                          >> filename
  print "    .meta{color:#555;margin:0 0 12px;}"           >> filename
  print "    dt{font-weight:600;margin-top:10px;}"         >> filename
  print "    dd{margin:4px 0 0 0;}"                        >> filename
  print "    a{color:#1d4ed8;text-decoration:none;}"        >> filename
  print "  </style>"                                      >> filename
  print "</head>"                                         >> filename
  print "<body>"                                          >> filename

  print "  <div class=\"card\">"                           >> filename
  print "    <h1>" prenom " " nom "</h1>"                  >> filename
  print "    <p class=\"meta\">Groupe : " groupe " • ID : " id "</p>" >> filename
  print "    <dl>"                                         >> filename
  print "      <dt>Email</dt>"                             >> filename
  print "      <dd><a href=\"mailto:" email "\">" email "</a></dd>" >> filename
  print "      <dt>Informations</dt>"                      >> filename
  print "      <dd>Page générée automatiquement via AWK.</dd>" >> filename
  print "    </dl>"                                        >> filename
  print "  </div>"                                         >> filename

  print "</body>"                                         >> filename
  print "</html>"                                         >> filename

  count++
}

END {
  print "OK: " count " page(s) générée(s) dans ./output/" > "/dev/stderr"
}
