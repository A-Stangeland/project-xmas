-- Engangsimport av listene fra det gamle nettstedet (pakkeliste, handleliste, oppgaver, program).
-- Kjør ÉN gang etter schema.sql. Etter dette er databasen hovedkilden for listene (B-017).
-- Kjører du den to ganger, får du duplikater; da kan du kjøre «delete from public.todos;» først.

insert into public.todos (list, category, title, assignee, cabin, due, done, sort) values
-- Felles utstyr (fra Pakkeliste)
('felles', null, 'Juletre',                                         'Kristin og Nils', 'Hytte 1', '2026-12-22', false, 10),
('felles', null, 'Julepynt og juletrefot',                          null,              null,      '2026-12-22', false, 20),
('felles', null, 'Brettspill og kortstokk',                         null,              null,      '2026-12-22', false, 30),
('felles', null, 'Høyttaler for julemusikk',                        null,              null,      '2026-12-22', false, 40),
('felles', null, 'Gaver',                                           'Alle',            null,      '2026-12-22', false, 50),
('felles', null, 'Vakuumpakket fenalår og akevitt (takkegave)',     'Stangeland',      'Hytte 2', '2026-12-22', false, 60),
('felles', null, '4 flasker vin til vin chaud',                     'Aleks',           'Hytte 1', '2026-12-22', true,  70),
('felles', null, 'Vin chaud-krydder',                               'Familien til Aleks', 'Hytte 1', '2026-12-22', false, 80),
('felles', null, 'Ost fra Frankrike',                               'Sunni',           'Hytte 1', '2026-12-22', false, 90),
('felles', null, 'Rakfisk',                                         'Nils',            'Hytte 1', '2026-12-22', false, 100),
('felles', null, 'Tomatsuppe (frossen)',                            'Aleks',           'Hytte 1', '2026-12-22', false, 110),
('felles', null, 'Kanelknuter',                                     'Aleks',           'Hytte 1', '2026-12-22', false, 120),
('felles', null, 'Ved',                                             null,              'Hytte 1', '2026-12-22', false, 130),

-- Handleliste (fra Handleliste)
('handle', 'Lille julaften', 'Spekemat',                                   'Øyen Aas',   'Hytte 1', '2026-12-22', false, 10),
('handle', 'Lille julaften', 'Ost (pluss det Sunni tar med fra Frankrike)', 'Øyen Aas',   'Hytte 1', '2026-12-22', false, 20),
('handle', 'Risengrynsgrøt', 'Risgryn',                                    'Stangeland', 'Hytte 1', '2026-12-22', false, 30),
('handle', 'Risengrynsgrøt', 'Melk',                                       'Stangeland', 'Hytte 1', '2026-12-22', false, 40),
('handle', 'Risengrynsgrøt', 'Sukker (R-013)',                             null,         'Hytte 1', '2026-12-22', false, 50),
('handle', 'Risengrynsgrøt', 'Vanilje (R-013)',                            null,         'Hytte 1', '2026-12-22', false, 60),
('handle', 'Vin chaud',      'Hel kanel',                                  'Familien til Aleks', 'Hytte 1', '2026-12-22', false, 70),
('handle', 'Vin chaud',      'Muskatnøtt',                                 'Familien til Aleks', 'Hytte 1', '2026-12-22', false, 80),
('handle', 'Vin chaud',      'Stjernanis',                                 'Familien til Aleks', 'Hytte 1', '2026-12-22', false, 90),
('handle', 'Vin chaud',      'Nellik',                                     'Familien til Aleks', 'Hytte 1', '2026-12-22', false, 100),
('handle', 'Vin chaud',      'Appelsin',                                   'Familien til Aleks', 'Hytte 1', '2026-12-22', false, 110),
('handle', 'Julemiddag',     'Ribbe',                                      'Øyen Aas',   'Hytte 1', '2026-12-22', false, 120),
('handle', 'Julemiddag',     'Medisterkaker',                              'Øyen Aas',   'Hytte 1', '2026-12-22', false, 130),
('handle', 'Julemiddag',     'Sossiser',                                   'Øyen Aas',   'Hytte 1', '2026-12-22', false, 140),
('handle', 'Julemiddag',     'Rosenkål',                                   'Øyen Aas',   'Hytte 1', '2026-12-22', false, 150),
('handle', 'Julemiddag',     'Mandelpoteter og annet tilbehør',            'Øyen Aas',   'Hytte 1', '2026-12-22', false, 160),
('handle', 'Julemiddag',     'Grønnkål (innvandrerbutikk)',                'Aleks',      'Hytte 1', '2026-12-22', false, 170),
('handle', 'Julemiddag',     'Mandler',                                    null,         'Hytte 1', '2026-12-22', false, 180),
('handle', 'Julemiddag',     'Sitron',                                     null,         'Hytte 1', '2026-12-22', false, 190),
('handle', 'Julemiddag',     'Parmesan',                                   null,         'Hytte 1', '2026-12-22', false, 200),
('handle', 'Julemiddag',     'Veggis-alternativ: torsk eller nøttestek (R-012)', 'Nina', 'Hytte 1', '2026-12-22', false, 210),
('handle', 'Julemiddag',     'Champagne (R-010)',                          null,         'Hytte 1', '2026-12-22', false, 220),
('handle', 'Julemiddag',     'Dessert (R-011)',                            null,         'Hytte 1', '2026-12-22', false, 230),
('handle', 'Frokost og 1. juledag', 'Frokostvarer (glutenfritt brød også)', 'Stangeland', null,     '2026-12-22', false, 240),
('handle', 'Frokost og 1. juledag', 'Ekstra brød til ostesmørbrød 25.12.',  'Stangeland', 'Hytte 1', '2026-12-22', false, 250),
('handle', 'Frokost og 1. juledag', 'Ekstra ost til ostesmørbrød 25.12.',   'Øyen Aas',   'Hytte 1', '2026-12-22', false, 260),
('handle', 'Husholdning',    'Tørkepapir',                                 null,         null,      null,         false, 270),
('handle', 'Husholdning',    'Oppvaskmiddel og oppvasktabletter',          null,         null,      null,         false, 280),
('handle', 'Husholdning',    'Søppelposer',                                null,         null,      null,         false, 290),
('handle', 'Husholdning',    'Toalettpapir',                               null,         null,      null,         false, 300),
('handle', 'Husholdning',    'Fyrstikker og tennbriketter',                null,         null,      null,         false, 310),
('handle', 'Husholdning',    'Telys og stearinlys',                        null,         null,      null,         false, 320),

-- Oppgaver for deltakerne (fra Oppgaver, T-ID beholdes)
('oppgaver', null, 'Sjekke kaffemaskin på Hytte 1 med Thor Gjermund (T-013)', 'Nils',    'Hytte 1', '2026-12-18', false, 10),
('oppgaver', null, 'Ta med juletre sammen med Nils (T-016)',                  'Kristin', 'Hytte 1', '2026-12-22', false, 20),
('oppgaver', null, 'Kjøpe veggis-alternativ, torsk eller nøttestek (T-017)',  'Nina',    'Hytte 1', '2026-12-22', false, 30),
('oppgaver', null, 'Fylle inn reiseplan: når du drar, hvordan du reiser og når du er fremme (T-004)', 'Alle', null, '2026-12-18', false, 40),
('oppgaver', null, 'Si fra om allergier eller kosthold som mangler på Mat-siden', 'Alle', null, '2026-12-18', false, 50),

-- På hytta (fra Program)
('opphold', null, 'Pynte juletreet (lille julaften)',     'Alle', 'Hytte 1', '2026-12-23', false, 10),
('opphold', null, 'Rydding og vask, Hytte 1',             'Alle', 'Hytte 1', '2026-12-26', false, 20),
('opphold', null, 'Rydding og vask, Hytte 2',             'Alle', 'Hytte 2', '2026-12-26', false, 30);
