// The files of the shipped sets (the showcase day and each kind's set, their JSON): each a file of the site, named by its path from the
// repo's root and held by its address on the app's own origin. This file is a piece of the site of its own, fetched the
// moment the page begins, and it is addresses alone, so the build counts it as data.
// WRITTEN by scripts/values/shipped-pictures.mjs from the folders; no line by hand (tests/values-shipped-list.test.ts).
import p0 from '../../data/showcase/day/alerts.json?url&no-inline';
import p1 from '../../data/showcase/day/fields/forecast/2026061818/meta.json?url&no-inline';
import p2 from '../../data/showcase/day/fields/index.json?url&no-inline';
import p3 from '../../data/showcase/day/fields/now/2026061902/meta.json?url&no-inline';
import p4 from '../../data/showcase/day/fields/rain/meta.json?url&no-inline';
import p5 from '../../data/showcase/day/fields/sky/aurora.json?url&no-inline';
import p6 from '../../data/showcase/day/fields/storms/index.json?url&no-inline';
import p7 from '../../data/showcase/day/fields/storms/kffc-sv-0142/20260619T0136Z.json?url&no-inline';
import p8 from '../../data/showcase/day/forecast/atlanta-ga.json?url&no-inline';
import p9 from '../../data/showcase/day/forecast/denver-co.json?url&no-inline';
import p10 from '../../data/showcase/day/forecast/nampa-id.json?url&no-inline';
import p11 from '../../data/showcase/day/forecast/new-york-ny.json?url&no-inline';
import p12 from '../../data/showcase/day/forecast/seattle-wa.json?url&no-inline';
import p13 from '../../data/showcase/day/grid/atlanta-ga.json?url&no-inline';
import p14 from '../../data/showcase/day/grid/denver-co.json?url&no-inline';
import p15 from '../../data/showcase/day/grid/nampa-id.json?url&no-inline';
import p16 from '../../data/showcase/day/grid/new-york-ny.json?url&no-inline';
import p17 from '../../data/showcase/day/grid/seattle-wa.json?url&no-inline';
import p18 from '../../data/showcase/day/hourly/atlanta-ga.json?url&no-inline';
import p19 from '../../data/showcase/day/hourly/denver-co.json?url&no-inline';
import p20 from '../../data/showcase/day/hourly/nampa-id.json?url&no-inline';
import p21 from '../../data/showcase/day/hourly/new-york-ny.json?url&no-inline';
import p22 from '../../data/showcase/day/hourly/seattle-wa.json?url&no-inline';
import p23 from '../../data/showcase/day/manifest.json?url&no-inline';
import p24 from '../../data/showcase/day/obs/KATL.json?url&no-inline';
import p25 from '../../data/showcase/day/obs/KBFI.json?url&no-inline';
import p26 from '../../data/showcase/day/obs/KBJC.json?url&no-inline';
import p27 from '../../data/showcase/day/obs/KHQZ.json?url&no-inline';
import p28 from '../../data/showcase/day/obs/KMAN.json?url&no-inline';
import p29 from '../../data/showcase/day/obs/KMRY.json?url&no-inline';
import p30 from '../../data/showcase/day/obs/KNYC.json?url&no-inline';
import p31 from '../../data/showcase/day/obs/KSEA.json?url&no-inline';
import p32 from '../../data/showcase/day/obs/KSLI.json?url&no-inline';
import p33 from '../../data/showcase/day/obs/KSRC.json?url&no-inline';
import p34 from '../../data/showcase/day/obslist/KBJC.json?url&no-inline';
import p35 from '../../data/showcase/day/points/atlanta-ga.json?url&no-inline';
import p36 from '../../data/showcase/day/points/denver-co.json?url&no-inline';
import p37 from '../../data/showcase/day/points/nampa-id.json?url&no-inline';
import p38 from '../../data/showcase/day/points/new-york-ny.json?url&no-inline';
import p39 from '../../data/showcase/day/points/seagoville-tx.json?url&no-inline';
import p40 from '../../data/showcase/day/points/seal-beach-ca.json?url&no-inline';
import p41 from '../../data/showcase/day/points/searcy-ar.json?url&no-inline';
import p42 from '../../data/showcase/day/points/seaside-ca.json?url&no-inline';
import p43 from '../../data/showcase/day/points/seatac-wa.json?url&no-inline';
import p44 from '../../data/showcase/day/points/seattle-wa.json?url&no-inline';
import p45 from '../../data/showcase/day/stations/atlanta-ga.json?url&no-inline';
import p46 from '../../data/showcase/day/stations/denver-co.json?url&no-inline';
import p47 from '../../data/showcase/day/stations/nampa-id.json?url&no-inline';
import p48 from '../../data/showcase/day/stations/new-york-ny.json?url&no-inline';
import p49 from '../../data/showcase/day/stations/seagoville-tx.json?url&no-inline';
import p50 from '../../data/showcase/day/stations/seal-beach-ca.json?url&no-inline';
import p51 from '../../data/showcase/day/stations/searcy-ar.json?url&no-inline';
import p52 from '../../data/showcase/day/stations/seaside-ca.json?url&no-inline';
import p53 from '../../data/showcase/day/stations/seatac-wa.json?url&no-inline';
import p54 from '../../data/showcase/day/stations/seattle-wa.json?url&no-inline';
import p55 from '../../data/showcase/kinds/blizzard/alerts.json?url&no-inline';
import p56 from '../../data/showcase/kinds/blizzard/fields/index.json?url&no-inline';
import p57 from '../../data/showcase/kinds/blizzard/fields/rain/meta.json?url&no-inline';
import p58 from '../../data/showcase/kinds/blizzard/fields/sky/aurora.json?url&no-inline';
import p59 from '../../data/showcase/kinds/blizzard/fields/storms/index.json?url&no-inline';
import p60 from '../../data/showcase/kinds/blizzard/forecast/denver-co.json?url&no-inline';
import p61 from '../../data/showcase/kinds/blizzard/grid/denver-co.json?url&no-inline';
import p62 from '../../data/showcase/kinds/blizzard/hourly/denver-co.json?url&no-inline';
import p63 from '../../data/showcase/kinds/blizzard/manifest.json?url&no-inline';
import p64 from '../../data/showcase/kinds/blizzard/obs/KBJC.json?url&no-inline';
import p65 from '../../data/showcase/kinds/blizzard/obslist/KBJC.json?url&no-inline';
import p66 from '../../data/showcase/kinds/blizzard/points/denver-co.json?url&no-inline';
import p67 from '../../data/showcase/kinds/blizzard/stations/denver-co.json?url&no-inline';
import p68 from '../../data/showcase/kinds/clear_night/alerts.json?url&no-inline';
import p69 from '../../data/showcase/kinds/clear_night/fields/index.json?url&no-inline';
import p70 from '../../data/showcase/kinds/clear_night/fields/rain/meta.json?url&no-inline';
import p71 from '../../data/showcase/kinds/clear_night/fields/sky/aurora.json?url&no-inline';
import p72 from '../../data/showcase/kinds/clear_night/fields/storms/index.json?url&no-inline';
import p73 from '../../data/showcase/kinds/clear_night/forecast/denver-co.json?url&no-inline';
import p74 from '../../data/showcase/kinds/clear_night/grid/denver-co.json?url&no-inline';
import p75 from '../../data/showcase/kinds/clear_night/hourly/denver-co.json?url&no-inline';
import p76 from '../../data/showcase/kinds/clear_night/manifest.json?url&no-inline';
import p77 from '../../data/showcase/kinds/clear_night/obs/KBJC.json?url&no-inline';
import p78 from '../../data/showcase/kinds/clear_night/obslist/KBJC.json?url&no-inline';
import p79 from '../../data/showcase/kinds/clear_night/points/denver-co.json?url&no-inline';
import p80 from '../../data/showcase/kinds/clear_night/stations/denver-co.json?url&no-inline';
import p81 from '../../data/showcase/kinds/cloudy/alerts.json?url&no-inline';
import p82 from '../../data/showcase/kinds/cloudy/fields/index.json?url&no-inline';
import p83 from '../../data/showcase/kinds/cloudy/fields/rain/meta.json?url&no-inline';
import p84 from '../../data/showcase/kinds/cloudy/fields/sky/aurora.json?url&no-inline';
import p85 from '../../data/showcase/kinds/cloudy/fields/storms/index.json?url&no-inline';
import p86 from '../../data/showcase/kinds/cloudy/forecast/denver-co.json?url&no-inline';
import p87 from '../../data/showcase/kinds/cloudy/grid/denver-co.json?url&no-inline';
import p88 from '../../data/showcase/kinds/cloudy/hourly/denver-co.json?url&no-inline';
import p89 from '../../data/showcase/kinds/cloudy/manifest.json?url&no-inline';
import p90 from '../../data/showcase/kinds/cloudy/obs/KBJC.json?url&no-inline';
import p91 from '../../data/showcase/kinds/cloudy/obslist/KBJC.json?url&no-inline';
import p92 from '../../data/showcase/kinds/cloudy/points/denver-co.json?url&no-inline';
import p93 from '../../data/showcase/kinds/cloudy/stations/denver-co.json?url&no-inline';
import p94 from '../../data/showcase/kinds/cold/alerts.json?url&no-inline';
import p95 from '../../data/showcase/kinds/cold/fields/index.json?url&no-inline';
import p96 from '../../data/showcase/kinds/cold/fields/rain/meta.json?url&no-inline';
import p97 from '../../data/showcase/kinds/cold/fields/sky/aurora.json?url&no-inline';
import p98 from '../../data/showcase/kinds/cold/fields/storms/index.json?url&no-inline';
import p99 from '../../data/showcase/kinds/cold/forecast/denver-co.json?url&no-inline';
import p100 from '../../data/showcase/kinds/cold/grid/denver-co.json?url&no-inline';
import p101 from '../../data/showcase/kinds/cold/hourly/denver-co.json?url&no-inline';
import p102 from '../../data/showcase/kinds/cold/manifest.json?url&no-inline';
import p103 from '../../data/showcase/kinds/cold/obs/KBJC.json?url&no-inline';
import p104 from '../../data/showcase/kinds/cold/obslist/KBJC.json?url&no-inline';
import p105 from '../../data/showcase/kinds/cold/points/denver-co.json?url&no-inline';
import p106 from '../../data/showcase/kinds/cold/stations/denver-co.json?url&no-inline';
import p107 from '../../data/showcase/kinds/dust/alerts.json?url&no-inline';
import p108 from '../../data/showcase/kinds/dust/fields/index.json?url&no-inline';
import p109 from '../../data/showcase/kinds/dust/fields/rain/meta.json?url&no-inline';
import p110 from '../../data/showcase/kinds/dust/fields/sky/aurora.json?url&no-inline';
import p111 from '../../data/showcase/kinds/dust/fields/storms/index.json?url&no-inline';
import p112 from '../../data/showcase/kinds/dust/forecast/denver-co.json?url&no-inline';
import p113 from '../../data/showcase/kinds/dust/grid/denver-co.json?url&no-inline';
import p114 from '../../data/showcase/kinds/dust/hourly/denver-co.json?url&no-inline';
import p115 from '../../data/showcase/kinds/dust/manifest.json?url&no-inline';
import p116 from '../../data/showcase/kinds/dust/obs/KBJC.json?url&no-inline';
import p117 from '../../data/showcase/kinds/dust/obslist/KBJC.json?url&no-inline';
import p118 from '../../data/showcase/kinds/dust/points/denver-co.json?url&no-inline';
import p119 from '../../data/showcase/kinds/dust/stations/denver-co.json?url&no-inline';
import p120 from '../../data/showcase/kinds/fog/alerts.json?url&no-inline';
import p121 from '../../data/showcase/kinds/fog/fields/index.json?url&no-inline';
import p122 from '../../data/showcase/kinds/fog/fields/rain/meta.json?url&no-inline';
import p123 from '../../data/showcase/kinds/fog/fields/sky/aurora.json?url&no-inline';
import p124 from '../../data/showcase/kinds/fog/fields/storms/index.json?url&no-inline';
import p125 from '../../data/showcase/kinds/fog/forecast/denver-co.json?url&no-inline';
import p126 from '../../data/showcase/kinds/fog/grid/denver-co.json?url&no-inline';
import p127 from '../../data/showcase/kinds/fog/hourly/denver-co.json?url&no-inline';
import p128 from '../../data/showcase/kinds/fog/manifest.json?url&no-inline';
import p129 from '../../data/showcase/kinds/fog/obs/KBJC.json?url&no-inline';
import p130 from '../../data/showcase/kinds/fog/obslist/KBJC.json?url&no-inline';
import p131 from '../../data/showcase/kinds/fog/points/denver-co.json?url&no-inline';
import p132 from '../../data/showcase/kinds/fog/stations/denver-co.json?url&no-inline';
import p133 from '../../data/showcase/kinds/full_moon/alerts.json?url&no-inline';
import p134 from '../../data/showcase/kinds/full_moon/fields/index.json?url&no-inline';
import p135 from '../../data/showcase/kinds/full_moon/fields/rain/meta.json?url&no-inline';
import p136 from '../../data/showcase/kinds/full_moon/fields/sky/aurora.json?url&no-inline';
import p137 from '../../data/showcase/kinds/full_moon/fields/storms/index.json?url&no-inline';
import p138 from '../../data/showcase/kinds/full_moon/forecast/denver-co.json?url&no-inline';
import p139 from '../../data/showcase/kinds/full_moon/grid/denver-co.json?url&no-inline';
import p140 from '../../data/showcase/kinds/full_moon/hourly/denver-co.json?url&no-inline';
import p141 from '../../data/showcase/kinds/full_moon/manifest.json?url&no-inline';
import p142 from '../../data/showcase/kinds/full_moon/obs/KBJC.json?url&no-inline';
import p143 from '../../data/showcase/kinds/full_moon/obslist/KBJC.json?url&no-inline';
import p144 from '../../data/showcase/kinds/full_moon/points/denver-co.json?url&no-inline';
import p145 from '../../data/showcase/kinds/full_moon/stations/denver-co.json?url&no-inline';
import p146 from '../../data/showcase/kinds/haze/alerts.json?url&no-inline';
import p147 from '../../data/showcase/kinds/haze/fields/index.json?url&no-inline';
import p148 from '../../data/showcase/kinds/haze/fields/rain/meta.json?url&no-inline';
import p149 from '../../data/showcase/kinds/haze/fields/sky/aurora.json?url&no-inline';
import p150 from '../../data/showcase/kinds/haze/fields/storms/index.json?url&no-inline';
import p151 from '../../data/showcase/kinds/haze/forecast/denver-co.json?url&no-inline';
import p152 from '../../data/showcase/kinds/haze/grid/denver-co.json?url&no-inline';
import p153 from '../../data/showcase/kinds/haze/hourly/denver-co.json?url&no-inline';
import p154 from '../../data/showcase/kinds/haze/manifest.json?url&no-inline';
import p155 from '../../data/showcase/kinds/haze/obs/KBJC.json?url&no-inline';
import p156 from '../../data/showcase/kinds/haze/obslist/KBJC.json?url&no-inline';
import p157 from '../../data/showcase/kinds/haze/points/denver-co.json?url&no-inline';
import p158 from '../../data/showcase/kinds/haze/stations/denver-co.json?url&no-inline';
import p159 from '../../data/showcase/kinds/heavy_rain/alerts.json?url&no-inline';
import p160 from '../../data/showcase/kinds/heavy_rain/fields/index.json?url&no-inline';
import p161 from '../../data/showcase/kinds/heavy_rain/fields/rain/meta.json?url&no-inline';
import p162 from '../../data/showcase/kinds/heavy_rain/fields/sky/aurora.json?url&no-inline';
import p163 from '../../data/showcase/kinds/heavy_rain/fields/storms/index.json?url&no-inline';
import p164 from '../../data/showcase/kinds/heavy_rain/forecast/denver-co.json?url&no-inline';
import p165 from '../../data/showcase/kinds/heavy_rain/grid/denver-co.json?url&no-inline';
import p166 from '../../data/showcase/kinds/heavy_rain/hourly/denver-co.json?url&no-inline';
import p167 from '../../data/showcase/kinds/heavy_rain/manifest.json?url&no-inline';
import p168 from '../../data/showcase/kinds/heavy_rain/obs/KBJC.json?url&no-inline';
import p169 from '../../data/showcase/kinds/heavy_rain/obslist/KBJC.json?url&no-inline';
import p170 from '../../data/showcase/kinds/heavy_rain/points/denver-co.json?url&no-inline';
import p171 from '../../data/showcase/kinds/heavy_rain/stations/denver-co.json?url&no-inline';
import p172 from '../../data/showcase/kinds/hot/alerts.json?url&no-inline';
import p173 from '../../data/showcase/kinds/hot/fields/index.json?url&no-inline';
import p174 from '../../data/showcase/kinds/hot/fields/rain/meta.json?url&no-inline';
import p175 from '../../data/showcase/kinds/hot/fields/sky/aurora.json?url&no-inline';
import p176 from '../../data/showcase/kinds/hot/fields/storms/index.json?url&no-inline';
import p177 from '../../data/showcase/kinds/hot/forecast/denver-co.json?url&no-inline';
import p178 from '../../data/showcase/kinds/hot/grid/denver-co.json?url&no-inline';
import p179 from '../../data/showcase/kinds/hot/hourly/denver-co.json?url&no-inline';
import p180 from '../../data/showcase/kinds/hot/manifest.json?url&no-inline';
import p181 from '../../data/showcase/kinds/hot/obs/KBJC.json?url&no-inline';
import p182 from '../../data/showcase/kinds/hot/obslist/KBJC.json?url&no-inline';
import p183 from '../../data/showcase/kinds/hot/points/denver-co.json?url&no-inline';
import p184 from '../../data/showcase/kinds/hot/stations/denver-co.json?url&no-inline';
import p185 from '../../data/showcase/kinds/hurricane/alerts.json?url&no-inline';
import p186 from '../../data/showcase/kinds/hurricane/fields/index.json?url&no-inline';
import p187 from '../../data/showcase/kinds/hurricane/fields/rain/meta.json?url&no-inline';
import p188 from '../../data/showcase/kinds/hurricane/fields/sky/aurora.json?url&no-inline';
import p189 from '../../data/showcase/kinds/hurricane/fields/storms/index.json?url&no-inline';
import p190 from '../../data/showcase/kinds/hurricane/fields/storms/kmfl-hu-1009/20260910T1654Z.json?url&no-inline';
import p191 from '../../data/showcase/kinds/hurricane/forecast/miami-fl.json?url&no-inline';
import p192 from '../../data/showcase/kinds/hurricane/grid/miami-fl.json?url&no-inline';
import p193 from '../../data/showcase/kinds/hurricane/hourly/miami-fl.json?url&no-inline';
import p194 from '../../data/showcase/kinds/hurricane/manifest.json?url&no-inline';
import p195 from '../../data/showcase/kinds/hurricane/obs/KMIA.json?url&no-inline';
import p196 from '../../data/showcase/kinds/hurricane/obslist/KMIA.json?url&no-inline';
import p197 from '../../data/showcase/kinds/hurricane/points/miami-fl.json?url&no-inline';
import p198 from '../../data/showcase/kinds/hurricane/stations/miami-fl.json?url&no-inline';
import p199 from '../../data/showcase/kinds/ice/alerts.json?url&no-inline';
import p200 from '../../data/showcase/kinds/ice/fields/index.json?url&no-inline';
import p201 from '../../data/showcase/kinds/ice/fields/rain/meta.json?url&no-inline';
import p202 from '../../data/showcase/kinds/ice/fields/sky/aurora.json?url&no-inline';
import p203 from '../../data/showcase/kinds/ice/fields/storms/index.json?url&no-inline';
import p204 from '../../data/showcase/kinds/ice/forecast/denver-co.json?url&no-inline';
import p205 from '../../data/showcase/kinds/ice/grid/denver-co.json?url&no-inline';
import p206 from '../../data/showcase/kinds/ice/hourly/denver-co.json?url&no-inline';
import p207 from '../../data/showcase/kinds/ice/manifest.json?url&no-inline';
import p208 from '../../data/showcase/kinds/ice/obs/KBJC.json?url&no-inline';
import p209 from '../../data/showcase/kinds/ice/obslist/KBJC.json?url&no-inline';
import p210 from '../../data/showcase/kinds/ice/points/denver-co.json?url&no-inline';
import p211 from '../../data/showcase/kinds/ice/stations/denver-co.json?url&no-inline';
import p212 from '../../data/showcase/kinds/northern_lights/alerts.json?url&no-inline';
import p213 from '../../data/showcase/kinds/northern_lights/fields/index.json?url&no-inline';
import p214 from '../../data/showcase/kinds/northern_lights/fields/rain/meta.json?url&no-inline';
import p215 from '../../data/showcase/kinds/northern_lights/fields/sky/aurora.json?url&no-inline';
import p216 from '../../data/showcase/kinds/northern_lights/fields/storms/index.json?url&no-inline';
import p217 from '../../data/showcase/kinds/northern_lights/forecast/denver-co.json?url&no-inline';
import p218 from '../../data/showcase/kinds/northern_lights/grid/denver-co.json?url&no-inline';
import p219 from '../../data/showcase/kinds/northern_lights/hourly/denver-co.json?url&no-inline';
import p220 from '../../data/showcase/kinds/northern_lights/manifest.json?url&no-inline';
import p221 from '../../data/showcase/kinds/northern_lights/obs/KBJC.json?url&no-inline';
import p222 from '../../data/showcase/kinds/northern_lights/obslist/KBJC.json?url&no-inline';
import p223 from '../../data/showcase/kinds/northern_lights/points/denver-co.json?url&no-inline';
import p224 from '../../data/showcase/kinds/northern_lights/stations/denver-co.json?url&no-inline';
import p225 from '../../data/showcase/kinds/partly_cloudy/alerts.json?url&no-inline';
import p226 from '../../data/showcase/kinds/partly_cloudy/fields/index.json?url&no-inline';
import p227 from '../../data/showcase/kinds/partly_cloudy/fields/rain/meta.json?url&no-inline';
import p228 from '../../data/showcase/kinds/partly_cloudy/fields/sky/aurora.json?url&no-inline';
import p229 from '../../data/showcase/kinds/partly_cloudy/fields/storms/index.json?url&no-inline';
import p230 from '../../data/showcase/kinds/partly_cloudy/forecast/denver-co.json?url&no-inline';
import p231 from '../../data/showcase/kinds/partly_cloudy/grid/denver-co.json?url&no-inline';
import p232 from '../../data/showcase/kinds/partly_cloudy/hourly/denver-co.json?url&no-inline';
import p233 from '../../data/showcase/kinds/partly_cloudy/manifest.json?url&no-inline';
import p234 from '../../data/showcase/kinds/partly_cloudy/obs/KBJC.json?url&no-inline';
import p235 from '../../data/showcase/kinds/partly_cloudy/obslist/KBJC.json?url&no-inline';
import p236 from '../../data/showcase/kinds/partly_cloudy/points/denver-co.json?url&no-inline';
import p237 from '../../data/showcase/kinds/partly_cloudy/stations/denver-co.json?url&no-inline';
import p238 from '../../data/showcase/kinds/partly_cloudy_night/alerts.json?url&no-inline';
import p239 from '../../data/showcase/kinds/partly_cloudy_night/fields/index.json?url&no-inline';
import p240 from '../../data/showcase/kinds/partly_cloudy_night/fields/rain/meta.json?url&no-inline';
import p241 from '../../data/showcase/kinds/partly_cloudy_night/fields/sky/aurora.json?url&no-inline';
import p242 from '../../data/showcase/kinds/partly_cloudy_night/fields/storms/index.json?url&no-inline';
import p243 from '../../data/showcase/kinds/partly_cloudy_night/forecast/denver-co.json?url&no-inline';
import p244 from '../../data/showcase/kinds/partly_cloudy_night/grid/denver-co.json?url&no-inline';
import p245 from '../../data/showcase/kinds/partly_cloudy_night/hourly/denver-co.json?url&no-inline';
import p246 from '../../data/showcase/kinds/partly_cloudy_night/manifest.json?url&no-inline';
import p247 from '../../data/showcase/kinds/partly_cloudy_night/obs/KBJC.json?url&no-inline';
import p248 from '../../data/showcase/kinds/partly_cloudy_night/obslist/KBJC.json?url&no-inline';
import p249 from '../../data/showcase/kinds/partly_cloudy_night/points/denver-co.json?url&no-inline';
import p250 from '../../data/showcase/kinds/partly_cloudy_night/stations/denver-co.json?url&no-inline';
import p251 from '../../data/showcase/kinds/rain/alerts.json?url&no-inline';
import p252 from '../../data/showcase/kinds/rain/fields/index.json?url&no-inline';
import p253 from '../../data/showcase/kinds/rain/fields/rain/meta.json?url&no-inline';
import p254 from '../../data/showcase/kinds/rain/fields/sky/aurora.json?url&no-inline';
import p255 from '../../data/showcase/kinds/rain/fields/storms/index.json?url&no-inline';
import p256 from '../../data/showcase/kinds/rain/forecast/denver-co.json?url&no-inline';
import p257 from '../../data/showcase/kinds/rain/grid/denver-co.json?url&no-inline';
import p258 from '../../data/showcase/kinds/rain/hourly/denver-co.json?url&no-inline';
import p259 from '../../data/showcase/kinds/rain/manifest.json?url&no-inline';
import p260 from '../../data/showcase/kinds/rain/obs/KBJC.json?url&no-inline';
import p261 from '../../data/showcase/kinds/rain/obslist/KBJC.json?url&no-inline';
import p262 from '../../data/showcase/kinds/rain/points/denver-co.json?url&no-inline';
import p263 from '../../data/showcase/kinds/rain/stations/denver-co.json?url&no-inline';
import p264 from '../../data/showcase/kinds/rainbow/alerts.json?url&no-inline';
import p265 from '../../data/showcase/kinds/rainbow/fields/forecast/2026061818/meta.json?url&no-inline';
import p266 from '../../data/showcase/kinds/rainbow/fields/index.json?url&no-inline';
import p267 from '../../data/showcase/kinds/rainbow/fields/now/2026061902/meta.json?url&no-inline';
import p268 from '../../data/showcase/kinds/rainbow/fields/rain/meta.json?url&no-inline';
import p269 from '../../data/showcase/kinds/rainbow/fields/sky/aurora.json?url&no-inline';
import p270 from '../../data/showcase/kinds/rainbow/fields/storms/index.json?url&no-inline';
import p271 from '../../data/showcase/kinds/rainbow/fields/storms/kffc-sv-0142/20260619T0136Z.json?url&no-inline';
import p272 from '../../data/showcase/kinds/rainbow/forecast/denver-co.json?url&no-inline';
import p273 from '../../data/showcase/kinds/rainbow/grid/denver-co.json?url&no-inline';
import p274 from '../../data/showcase/kinds/rainbow/hourly/denver-co.json?url&no-inline';
import p275 from '../../data/showcase/kinds/rainbow/manifest.json?url&no-inline';
import p276 from '../../data/showcase/kinds/rainbow/obs/KBJC.json?url&no-inline';
import p277 from '../../data/showcase/kinds/rainbow/obslist/KBJC.json?url&no-inline';
import p278 from '../../data/showcase/kinds/rainbow/points/denver-co.json?url&no-inline';
import p279 from '../../data/showcase/kinds/rainbow/stations/denver-co.json?url&no-inline';
import p280 from '../../data/showcase/kinds/showers/alerts.json?url&no-inline';
import p281 from '../../data/showcase/kinds/showers/fields/index.json?url&no-inline';
import p282 from '../../data/showcase/kinds/showers/fields/rain/meta.json?url&no-inline';
import p283 from '../../data/showcase/kinds/showers/fields/sky/aurora.json?url&no-inline';
import p284 from '../../data/showcase/kinds/showers/fields/storms/index.json?url&no-inline';
import p285 from '../../data/showcase/kinds/showers/forecast/denver-co.json?url&no-inline';
import p286 from '../../data/showcase/kinds/showers/grid/denver-co.json?url&no-inline';
import p287 from '../../data/showcase/kinds/showers/hourly/denver-co.json?url&no-inline';
import p288 from '../../data/showcase/kinds/showers/manifest.json?url&no-inline';
import p289 from '../../data/showcase/kinds/showers/obs/KBJC.json?url&no-inline';
import p290 from '../../data/showcase/kinds/showers/obslist/KBJC.json?url&no-inline';
import p291 from '../../data/showcase/kinds/showers/points/denver-co.json?url&no-inline';
import p292 from '../../data/showcase/kinds/showers/stations/denver-co.json?url&no-inline';
import p293 from '../../data/showcase/kinds/smoke/alerts.json?url&no-inline';
import p294 from '../../data/showcase/kinds/smoke/fields/index.json?url&no-inline';
import p295 from '../../data/showcase/kinds/smoke/fields/rain/meta.json?url&no-inline';
import p296 from '../../data/showcase/kinds/smoke/fields/sky/aurora.json?url&no-inline';
import p297 from '../../data/showcase/kinds/smoke/fields/storms/index.json?url&no-inline';
import p298 from '../../data/showcase/kinds/smoke/forecast/denver-co.json?url&no-inline';
import p299 from '../../data/showcase/kinds/smoke/grid/denver-co.json?url&no-inline';
import p300 from '../../data/showcase/kinds/smoke/hourly/denver-co.json?url&no-inline';
import p301 from '../../data/showcase/kinds/smoke/manifest.json?url&no-inline';
import p302 from '../../data/showcase/kinds/smoke/obs/KBJC.json?url&no-inline';
import p303 from '../../data/showcase/kinds/smoke/obslist/KBJC.json?url&no-inline';
import p304 from '../../data/showcase/kinds/smoke/points/denver-co.json?url&no-inline';
import p305 from '../../data/showcase/kinds/smoke/stations/denver-co.json?url&no-inline';
import p306 from '../../data/showcase/kinds/snow/alerts.json?url&no-inline';
import p307 from '../../data/showcase/kinds/snow/fields/index.json?url&no-inline';
import p308 from '../../data/showcase/kinds/snow/fields/rain/meta.json?url&no-inline';
import p309 from '../../data/showcase/kinds/snow/fields/sky/aurora.json?url&no-inline';
import p310 from '../../data/showcase/kinds/snow/fields/storms/index.json?url&no-inline';
import p311 from '../../data/showcase/kinds/snow/forecast/denver-co.json?url&no-inline';
import p312 from '../../data/showcase/kinds/snow/grid/denver-co.json?url&no-inline';
import p313 from '../../data/showcase/kinds/snow/hourly/denver-co.json?url&no-inline';
import p314 from '../../data/showcase/kinds/snow/manifest.json?url&no-inline';
import p315 from '../../data/showcase/kinds/snow/obs/KBJC.json?url&no-inline';
import p316 from '../../data/showcase/kinds/snow/obslist/KBJC.json?url&no-inline';
import p317 from '../../data/showcase/kinds/snow/points/denver-co.json?url&no-inline';
import p318 from '../../data/showcase/kinds/snow/stations/denver-co.json?url&no-inline';
import p319 from '../../data/showcase/kinds/stars/alerts.json?url&no-inline';
import p320 from '../../data/showcase/kinds/stars/fields/index.json?url&no-inline';
import p321 from '../../data/showcase/kinds/stars/fields/rain/meta.json?url&no-inline';
import p322 from '../../data/showcase/kinds/stars/fields/sky/aurora.json?url&no-inline';
import p323 from '../../data/showcase/kinds/stars/fields/storms/index.json?url&no-inline';
import p324 from '../../data/showcase/kinds/stars/forecast/denver-co.json?url&no-inline';
import p325 from '../../data/showcase/kinds/stars/grid/denver-co.json?url&no-inline';
import p326 from '../../data/showcase/kinds/stars/hourly/denver-co.json?url&no-inline';
import p327 from '../../data/showcase/kinds/stars/manifest.json?url&no-inline';
import p328 from '../../data/showcase/kinds/stars/obs/KBJC.json?url&no-inline';
import p329 from '../../data/showcase/kinds/stars/obslist/KBJC.json?url&no-inline';
import p330 from '../../data/showcase/kinds/stars/points/denver-co.json?url&no-inline';
import p331 from '../../data/showcase/kinds/stars/stations/denver-co.json?url&no-inline';
import p332 from '../../data/showcase/kinds/sunny/alerts.json?url&no-inline';
import p333 from '../../data/showcase/kinds/sunny/fields/index.json?url&no-inline';
import p334 from '../../data/showcase/kinds/sunny/fields/rain/meta.json?url&no-inline';
import p335 from '../../data/showcase/kinds/sunny/fields/sky/aurora.json?url&no-inline';
import p336 from '../../data/showcase/kinds/sunny/fields/storms/index.json?url&no-inline';
import p337 from '../../data/showcase/kinds/sunny/forecast/denver-co.json?url&no-inline';
import p338 from '../../data/showcase/kinds/sunny/grid/denver-co.json?url&no-inline';
import p339 from '../../data/showcase/kinds/sunny/hourly/denver-co.json?url&no-inline';
import p340 from '../../data/showcase/kinds/sunny/manifest.json?url&no-inline';
import p341 from '../../data/showcase/kinds/sunny/obs/KBJC.json?url&no-inline';
import p342 from '../../data/showcase/kinds/sunny/obslist/KBJC.json?url&no-inline';
import p343 from '../../data/showcase/kinds/sunny/points/denver-co.json?url&no-inline';
import p344 from '../../data/showcase/kinds/sunny/stations/denver-co.json?url&no-inline';
import p345 from '../../data/showcase/kinds/thunderstorm/alerts.json?url&no-inline';
import p346 from '../../data/showcase/kinds/thunderstorm/fields/index.json?url&no-inline';
import p347 from '../../data/showcase/kinds/thunderstorm/fields/rain/meta.json?url&no-inline';
import p348 from '../../data/showcase/kinds/thunderstorm/fields/sky/aurora.json?url&no-inline';
import p349 from '../../data/showcase/kinds/thunderstorm/fields/storms/index.json?url&no-inline';
import p350 from '../../data/showcase/kinds/thunderstorm/forecast/denver-co.json?url&no-inline';
import p351 from '../../data/showcase/kinds/thunderstorm/grid/denver-co.json?url&no-inline';
import p352 from '../../data/showcase/kinds/thunderstorm/hourly/denver-co.json?url&no-inline';
import p353 from '../../data/showcase/kinds/thunderstorm/manifest.json?url&no-inline';
import p354 from '../../data/showcase/kinds/thunderstorm/obs/KBJC.json?url&no-inline';
import p355 from '../../data/showcase/kinds/thunderstorm/obslist/KBJC.json?url&no-inline';
import p356 from '../../data/showcase/kinds/thunderstorm/points/denver-co.json?url&no-inline';
import p357 from '../../data/showcase/kinds/thunderstorm/stations/denver-co.json?url&no-inline';
import p358 from '../../data/showcase/kinds/tornado/alerts.json?url&no-inline';
import p359 from '../../data/showcase/kinds/tornado/fields/index.json?url&no-inline';
import p360 from '../../data/showcase/kinds/tornado/fields/rain/meta.json?url&no-inline';
import p361 from '../../data/showcase/kinds/tornado/fields/sky/aurora.json?url&no-inline';
import p362 from '../../data/showcase/kinds/tornado/fields/storms/index.json?url&no-inline';
import p363 from '../../data/showcase/kinds/tornado/fields/storms/kbou-to-0031/20260618T2254Z.json?url&no-inline';
import p364 from '../../data/showcase/kinds/tornado/forecast/denver-co.json?url&no-inline';
import p365 from '../../data/showcase/kinds/tornado/grid/denver-co.json?url&no-inline';
import p366 from '../../data/showcase/kinds/tornado/hourly/denver-co.json?url&no-inline';
import p367 from '../../data/showcase/kinds/tornado/manifest.json?url&no-inline';
import p368 from '../../data/showcase/kinds/tornado/obs/KBJC.json?url&no-inline';
import p369 from '../../data/showcase/kinds/tornado/obslist/KBJC.json?url&no-inline';
import p370 from '../../data/showcase/kinds/tornado/points/denver-co.json?url&no-inline';
import p371 from '../../data/showcase/kinds/tornado/stations/denver-co.json?url&no-inline';
import p372 from '../../data/showcase/kinds/windy/alerts.json?url&no-inline';
import p373 from '../../data/showcase/kinds/windy/fields/index.json?url&no-inline';
import p374 from '../../data/showcase/kinds/windy/fields/rain/meta.json?url&no-inline';
import p375 from '../../data/showcase/kinds/windy/fields/sky/aurora.json?url&no-inline';
import p376 from '../../data/showcase/kinds/windy/fields/storms/index.json?url&no-inline';
import p377 from '../../data/showcase/kinds/windy/forecast/denver-co.json?url&no-inline';
import p378 from '../../data/showcase/kinds/windy/grid/denver-co.json?url&no-inline';
import p379 from '../../data/showcase/kinds/windy/hourly/denver-co.json?url&no-inline';
import p380 from '../../data/showcase/kinds/windy/manifest.json?url&no-inline';
import p381 from '../../data/showcase/kinds/windy/obs/KBJC.json?url&no-inline';
import p382 from '../../data/showcase/kinds/windy/obslist/KBJC.json?url&no-inline';
import p383 from '../../data/showcase/kinds/windy/points/denver-co.json?url&no-inline';
import p384 from '../../data/showcase/kinds/windy/stations/denver-co.json?url&no-inline';

const LIST: Record<string, string> = {
  'data/showcase/day/alerts.json': p0,
  'data/showcase/day/fields/forecast/2026061818/meta.json': p1,
  'data/showcase/day/fields/index.json': p2,
  'data/showcase/day/fields/now/2026061902/meta.json': p3,
  'data/showcase/day/fields/rain/meta.json': p4,
  'data/showcase/day/fields/sky/aurora.json': p5,
  'data/showcase/day/fields/storms/index.json': p6,
  'data/showcase/day/fields/storms/kffc-sv-0142/20260619T0136Z.json': p7,
  'data/showcase/day/forecast/atlanta-ga.json': p8,
  'data/showcase/day/forecast/denver-co.json': p9,
  'data/showcase/day/forecast/nampa-id.json': p10,
  'data/showcase/day/forecast/new-york-ny.json': p11,
  'data/showcase/day/forecast/seattle-wa.json': p12,
  'data/showcase/day/grid/atlanta-ga.json': p13,
  'data/showcase/day/grid/denver-co.json': p14,
  'data/showcase/day/grid/nampa-id.json': p15,
  'data/showcase/day/grid/new-york-ny.json': p16,
  'data/showcase/day/grid/seattle-wa.json': p17,
  'data/showcase/day/hourly/atlanta-ga.json': p18,
  'data/showcase/day/hourly/denver-co.json': p19,
  'data/showcase/day/hourly/nampa-id.json': p20,
  'data/showcase/day/hourly/new-york-ny.json': p21,
  'data/showcase/day/hourly/seattle-wa.json': p22,
  'data/showcase/day/manifest.json': p23,
  'data/showcase/day/obs/KATL.json': p24,
  'data/showcase/day/obs/KBFI.json': p25,
  'data/showcase/day/obs/KBJC.json': p26,
  'data/showcase/day/obs/KHQZ.json': p27,
  'data/showcase/day/obs/KMAN.json': p28,
  'data/showcase/day/obs/KMRY.json': p29,
  'data/showcase/day/obs/KNYC.json': p30,
  'data/showcase/day/obs/KSEA.json': p31,
  'data/showcase/day/obs/KSLI.json': p32,
  'data/showcase/day/obs/KSRC.json': p33,
  'data/showcase/day/obslist/KBJC.json': p34,
  'data/showcase/day/points/atlanta-ga.json': p35,
  'data/showcase/day/points/denver-co.json': p36,
  'data/showcase/day/points/nampa-id.json': p37,
  'data/showcase/day/points/new-york-ny.json': p38,
  'data/showcase/day/points/seagoville-tx.json': p39,
  'data/showcase/day/points/seal-beach-ca.json': p40,
  'data/showcase/day/points/searcy-ar.json': p41,
  'data/showcase/day/points/seaside-ca.json': p42,
  'data/showcase/day/points/seatac-wa.json': p43,
  'data/showcase/day/points/seattle-wa.json': p44,
  'data/showcase/day/stations/atlanta-ga.json': p45,
  'data/showcase/day/stations/denver-co.json': p46,
  'data/showcase/day/stations/nampa-id.json': p47,
  'data/showcase/day/stations/new-york-ny.json': p48,
  'data/showcase/day/stations/seagoville-tx.json': p49,
  'data/showcase/day/stations/seal-beach-ca.json': p50,
  'data/showcase/day/stations/searcy-ar.json': p51,
  'data/showcase/day/stations/seaside-ca.json': p52,
  'data/showcase/day/stations/seatac-wa.json': p53,
  'data/showcase/day/stations/seattle-wa.json': p54,
  'data/showcase/kinds/blizzard/alerts.json': p55,
  'data/showcase/kinds/blizzard/fields/index.json': p56,
  'data/showcase/kinds/blizzard/fields/rain/meta.json': p57,
  'data/showcase/kinds/blizzard/fields/sky/aurora.json': p58,
  'data/showcase/kinds/blizzard/fields/storms/index.json': p59,
  'data/showcase/kinds/blizzard/forecast/denver-co.json': p60,
  'data/showcase/kinds/blizzard/grid/denver-co.json': p61,
  'data/showcase/kinds/blizzard/hourly/denver-co.json': p62,
  'data/showcase/kinds/blizzard/manifest.json': p63,
  'data/showcase/kinds/blizzard/obs/KBJC.json': p64,
  'data/showcase/kinds/blizzard/obslist/KBJC.json': p65,
  'data/showcase/kinds/blizzard/points/denver-co.json': p66,
  'data/showcase/kinds/blizzard/stations/denver-co.json': p67,
  'data/showcase/kinds/clear_night/alerts.json': p68,
  'data/showcase/kinds/clear_night/fields/index.json': p69,
  'data/showcase/kinds/clear_night/fields/rain/meta.json': p70,
  'data/showcase/kinds/clear_night/fields/sky/aurora.json': p71,
  'data/showcase/kinds/clear_night/fields/storms/index.json': p72,
  'data/showcase/kinds/clear_night/forecast/denver-co.json': p73,
  'data/showcase/kinds/clear_night/grid/denver-co.json': p74,
  'data/showcase/kinds/clear_night/hourly/denver-co.json': p75,
  'data/showcase/kinds/clear_night/manifest.json': p76,
  'data/showcase/kinds/clear_night/obs/KBJC.json': p77,
  'data/showcase/kinds/clear_night/obslist/KBJC.json': p78,
  'data/showcase/kinds/clear_night/points/denver-co.json': p79,
  'data/showcase/kinds/clear_night/stations/denver-co.json': p80,
  'data/showcase/kinds/cloudy/alerts.json': p81,
  'data/showcase/kinds/cloudy/fields/index.json': p82,
  'data/showcase/kinds/cloudy/fields/rain/meta.json': p83,
  'data/showcase/kinds/cloudy/fields/sky/aurora.json': p84,
  'data/showcase/kinds/cloudy/fields/storms/index.json': p85,
  'data/showcase/kinds/cloudy/forecast/denver-co.json': p86,
  'data/showcase/kinds/cloudy/grid/denver-co.json': p87,
  'data/showcase/kinds/cloudy/hourly/denver-co.json': p88,
  'data/showcase/kinds/cloudy/manifest.json': p89,
  'data/showcase/kinds/cloudy/obs/KBJC.json': p90,
  'data/showcase/kinds/cloudy/obslist/KBJC.json': p91,
  'data/showcase/kinds/cloudy/points/denver-co.json': p92,
  'data/showcase/kinds/cloudy/stations/denver-co.json': p93,
  'data/showcase/kinds/cold/alerts.json': p94,
  'data/showcase/kinds/cold/fields/index.json': p95,
  'data/showcase/kinds/cold/fields/rain/meta.json': p96,
  'data/showcase/kinds/cold/fields/sky/aurora.json': p97,
  'data/showcase/kinds/cold/fields/storms/index.json': p98,
  'data/showcase/kinds/cold/forecast/denver-co.json': p99,
  'data/showcase/kinds/cold/grid/denver-co.json': p100,
  'data/showcase/kinds/cold/hourly/denver-co.json': p101,
  'data/showcase/kinds/cold/manifest.json': p102,
  'data/showcase/kinds/cold/obs/KBJC.json': p103,
  'data/showcase/kinds/cold/obslist/KBJC.json': p104,
  'data/showcase/kinds/cold/points/denver-co.json': p105,
  'data/showcase/kinds/cold/stations/denver-co.json': p106,
  'data/showcase/kinds/dust/alerts.json': p107,
  'data/showcase/kinds/dust/fields/index.json': p108,
  'data/showcase/kinds/dust/fields/rain/meta.json': p109,
  'data/showcase/kinds/dust/fields/sky/aurora.json': p110,
  'data/showcase/kinds/dust/fields/storms/index.json': p111,
  'data/showcase/kinds/dust/forecast/denver-co.json': p112,
  'data/showcase/kinds/dust/grid/denver-co.json': p113,
  'data/showcase/kinds/dust/hourly/denver-co.json': p114,
  'data/showcase/kinds/dust/manifest.json': p115,
  'data/showcase/kinds/dust/obs/KBJC.json': p116,
  'data/showcase/kinds/dust/obslist/KBJC.json': p117,
  'data/showcase/kinds/dust/points/denver-co.json': p118,
  'data/showcase/kinds/dust/stations/denver-co.json': p119,
  'data/showcase/kinds/fog/alerts.json': p120,
  'data/showcase/kinds/fog/fields/index.json': p121,
  'data/showcase/kinds/fog/fields/rain/meta.json': p122,
  'data/showcase/kinds/fog/fields/sky/aurora.json': p123,
  'data/showcase/kinds/fog/fields/storms/index.json': p124,
  'data/showcase/kinds/fog/forecast/denver-co.json': p125,
  'data/showcase/kinds/fog/grid/denver-co.json': p126,
  'data/showcase/kinds/fog/hourly/denver-co.json': p127,
  'data/showcase/kinds/fog/manifest.json': p128,
  'data/showcase/kinds/fog/obs/KBJC.json': p129,
  'data/showcase/kinds/fog/obslist/KBJC.json': p130,
  'data/showcase/kinds/fog/points/denver-co.json': p131,
  'data/showcase/kinds/fog/stations/denver-co.json': p132,
  'data/showcase/kinds/full_moon/alerts.json': p133,
  'data/showcase/kinds/full_moon/fields/index.json': p134,
  'data/showcase/kinds/full_moon/fields/rain/meta.json': p135,
  'data/showcase/kinds/full_moon/fields/sky/aurora.json': p136,
  'data/showcase/kinds/full_moon/fields/storms/index.json': p137,
  'data/showcase/kinds/full_moon/forecast/denver-co.json': p138,
  'data/showcase/kinds/full_moon/grid/denver-co.json': p139,
  'data/showcase/kinds/full_moon/hourly/denver-co.json': p140,
  'data/showcase/kinds/full_moon/manifest.json': p141,
  'data/showcase/kinds/full_moon/obs/KBJC.json': p142,
  'data/showcase/kinds/full_moon/obslist/KBJC.json': p143,
  'data/showcase/kinds/full_moon/points/denver-co.json': p144,
  'data/showcase/kinds/full_moon/stations/denver-co.json': p145,
  'data/showcase/kinds/haze/alerts.json': p146,
  'data/showcase/kinds/haze/fields/index.json': p147,
  'data/showcase/kinds/haze/fields/rain/meta.json': p148,
  'data/showcase/kinds/haze/fields/sky/aurora.json': p149,
  'data/showcase/kinds/haze/fields/storms/index.json': p150,
  'data/showcase/kinds/haze/forecast/denver-co.json': p151,
  'data/showcase/kinds/haze/grid/denver-co.json': p152,
  'data/showcase/kinds/haze/hourly/denver-co.json': p153,
  'data/showcase/kinds/haze/manifest.json': p154,
  'data/showcase/kinds/haze/obs/KBJC.json': p155,
  'data/showcase/kinds/haze/obslist/KBJC.json': p156,
  'data/showcase/kinds/haze/points/denver-co.json': p157,
  'data/showcase/kinds/haze/stations/denver-co.json': p158,
  'data/showcase/kinds/heavy_rain/alerts.json': p159,
  'data/showcase/kinds/heavy_rain/fields/index.json': p160,
  'data/showcase/kinds/heavy_rain/fields/rain/meta.json': p161,
  'data/showcase/kinds/heavy_rain/fields/sky/aurora.json': p162,
  'data/showcase/kinds/heavy_rain/fields/storms/index.json': p163,
  'data/showcase/kinds/heavy_rain/forecast/denver-co.json': p164,
  'data/showcase/kinds/heavy_rain/grid/denver-co.json': p165,
  'data/showcase/kinds/heavy_rain/hourly/denver-co.json': p166,
  'data/showcase/kinds/heavy_rain/manifest.json': p167,
  'data/showcase/kinds/heavy_rain/obs/KBJC.json': p168,
  'data/showcase/kinds/heavy_rain/obslist/KBJC.json': p169,
  'data/showcase/kinds/heavy_rain/points/denver-co.json': p170,
  'data/showcase/kinds/heavy_rain/stations/denver-co.json': p171,
  'data/showcase/kinds/hot/alerts.json': p172,
  'data/showcase/kinds/hot/fields/index.json': p173,
  'data/showcase/kinds/hot/fields/rain/meta.json': p174,
  'data/showcase/kinds/hot/fields/sky/aurora.json': p175,
  'data/showcase/kinds/hot/fields/storms/index.json': p176,
  'data/showcase/kinds/hot/forecast/denver-co.json': p177,
  'data/showcase/kinds/hot/grid/denver-co.json': p178,
  'data/showcase/kinds/hot/hourly/denver-co.json': p179,
  'data/showcase/kinds/hot/manifest.json': p180,
  'data/showcase/kinds/hot/obs/KBJC.json': p181,
  'data/showcase/kinds/hot/obslist/KBJC.json': p182,
  'data/showcase/kinds/hot/points/denver-co.json': p183,
  'data/showcase/kinds/hot/stations/denver-co.json': p184,
  'data/showcase/kinds/hurricane/alerts.json': p185,
  'data/showcase/kinds/hurricane/fields/index.json': p186,
  'data/showcase/kinds/hurricane/fields/rain/meta.json': p187,
  'data/showcase/kinds/hurricane/fields/sky/aurora.json': p188,
  'data/showcase/kinds/hurricane/fields/storms/index.json': p189,
  'data/showcase/kinds/hurricane/fields/storms/kmfl-hu-1009/20260910T1654Z.json': p190,
  'data/showcase/kinds/hurricane/forecast/miami-fl.json': p191,
  'data/showcase/kinds/hurricane/grid/miami-fl.json': p192,
  'data/showcase/kinds/hurricane/hourly/miami-fl.json': p193,
  'data/showcase/kinds/hurricane/manifest.json': p194,
  'data/showcase/kinds/hurricane/obs/KMIA.json': p195,
  'data/showcase/kinds/hurricane/obslist/KMIA.json': p196,
  'data/showcase/kinds/hurricane/points/miami-fl.json': p197,
  'data/showcase/kinds/hurricane/stations/miami-fl.json': p198,
  'data/showcase/kinds/ice/alerts.json': p199,
  'data/showcase/kinds/ice/fields/index.json': p200,
  'data/showcase/kinds/ice/fields/rain/meta.json': p201,
  'data/showcase/kinds/ice/fields/sky/aurora.json': p202,
  'data/showcase/kinds/ice/fields/storms/index.json': p203,
  'data/showcase/kinds/ice/forecast/denver-co.json': p204,
  'data/showcase/kinds/ice/grid/denver-co.json': p205,
  'data/showcase/kinds/ice/hourly/denver-co.json': p206,
  'data/showcase/kinds/ice/manifest.json': p207,
  'data/showcase/kinds/ice/obs/KBJC.json': p208,
  'data/showcase/kinds/ice/obslist/KBJC.json': p209,
  'data/showcase/kinds/ice/points/denver-co.json': p210,
  'data/showcase/kinds/ice/stations/denver-co.json': p211,
  'data/showcase/kinds/northern_lights/alerts.json': p212,
  'data/showcase/kinds/northern_lights/fields/index.json': p213,
  'data/showcase/kinds/northern_lights/fields/rain/meta.json': p214,
  'data/showcase/kinds/northern_lights/fields/sky/aurora.json': p215,
  'data/showcase/kinds/northern_lights/fields/storms/index.json': p216,
  'data/showcase/kinds/northern_lights/forecast/denver-co.json': p217,
  'data/showcase/kinds/northern_lights/grid/denver-co.json': p218,
  'data/showcase/kinds/northern_lights/hourly/denver-co.json': p219,
  'data/showcase/kinds/northern_lights/manifest.json': p220,
  'data/showcase/kinds/northern_lights/obs/KBJC.json': p221,
  'data/showcase/kinds/northern_lights/obslist/KBJC.json': p222,
  'data/showcase/kinds/northern_lights/points/denver-co.json': p223,
  'data/showcase/kinds/northern_lights/stations/denver-co.json': p224,
  'data/showcase/kinds/partly_cloudy/alerts.json': p225,
  'data/showcase/kinds/partly_cloudy/fields/index.json': p226,
  'data/showcase/kinds/partly_cloudy/fields/rain/meta.json': p227,
  'data/showcase/kinds/partly_cloudy/fields/sky/aurora.json': p228,
  'data/showcase/kinds/partly_cloudy/fields/storms/index.json': p229,
  'data/showcase/kinds/partly_cloudy/forecast/denver-co.json': p230,
  'data/showcase/kinds/partly_cloudy/grid/denver-co.json': p231,
  'data/showcase/kinds/partly_cloudy/hourly/denver-co.json': p232,
  'data/showcase/kinds/partly_cloudy/manifest.json': p233,
  'data/showcase/kinds/partly_cloudy/obs/KBJC.json': p234,
  'data/showcase/kinds/partly_cloudy/obslist/KBJC.json': p235,
  'data/showcase/kinds/partly_cloudy/points/denver-co.json': p236,
  'data/showcase/kinds/partly_cloudy/stations/denver-co.json': p237,
  'data/showcase/kinds/partly_cloudy_night/alerts.json': p238,
  'data/showcase/kinds/partly_cloudy_night/fields/index.json': p239,
  'data/showcase/kinds/partly_cloudy_night/fields/rain/meta.json': p240,
  'data/showcase/kinds/partly_cloudy_night/fields/sky/aurora.json': p241,
  'data/showcase/kinds/partly_cloudy_night/fields/storms/index.json': p242,
  'data/showcase/kinds/partly_cloudy_night/forecast/denver-co.json': p243,
  'data/showcase/kinds/partly_cloudy_night/grid/denver-co.json': p244,
  'data/showcase/kinds/partly_cloudy_night/hourly/denver-co.json': p245,
  'data/showcase/kinds/partly_cloudy_night/manifest.json': p246,
  'data/showcase/kinds/partly_cloudy_night/obs/KBJC.json': p247,
  'data/showcase/kinds/partly_cloudy_night/obslist/KBJC.json': p248,
  'data/showcase/kinds/partly_cloudy_night/points/denver-co.json': p249,
  'data/showcase/kinds/partly_cloudy_night/stations/denver-co.json': p250,
  'data/showcase/kinds/rain/alerts.json': p251,
  'data/showcase/kinds/rain/fields/index.json': p252,
  'data/showcase/kinds/rain/fields/rain/meta.json': p253,
  'data/showcase/kinds/rain/fields/sky/aurora.json': p254,
  'data/showcase/kinds/rain/fields/storms/index.json': p255,
  'data/showcase/kinds/rain/forecast/denver-co.json': p256,
  'data/showcase/kinds/rain/grid/denver-co.json': p257,
  'data/showcase/kinds/rain/hourly/denver-co.json': p258,
  'data/showcase/kinds/rain/manifest.json': p259,
  'data/showcase/kinds/rain/obs/KBJC.json': p260,
  'data/showcase/kinds/rain/obslist/KBJC.json': p261,
  'data/showcase/kinds/rain/points/denver-co.json': p262,
  'data/showcase/kinds/rain/stations/denver-co.json': p263,
  'data/showcase/kinds/rainbow/alerts.json': p264,
  'data/showcase/kinds/rainbow/fields/forecast/2026061818/meta.json': p265,
  'data/showcase/kinds/rainbow/fields/index.json': p266,
  'data/showcase/kinds/rainbow/fields/now/2026061902/meta.json': p267,
  'data/showcase/kinds/rainbow/fields/rain/meta.json': p268,
  'data/showcase/kinds/rainbow/fields/sky/aurora.json': p269,
  'data/showcase/kinds/rainbow/fields/storms/index.json': p270,
  'data/showcase/kinds/rainbow/fields/storms/kffc-sv-0142/20260619T0136Z.json': p271,
  'data/showcase/kinds/rainbow/forecast/denver-co.json': p272,
  'data/showcase/kinds/rainbow/grid/denver-co.json': p273,
  'data/showcase/kinds/rainbow/hourly/denver-co.json': p274,
  'data/showcase/kinds/rainbow/manifest.json': p275,
  'data/showcase/kinds/rainbow/obs/KBJC.json': p276,
  'data/showcase/kinds/rainbow/obslist/KBJC.json': p277,
  'data/showcase/kinds/rainbow/points/denver-co.json': p278,
  'data/showcase/kinds/rainbow/stations/denver-co.json': p279,
  'data/showcase/kinds/showers/alerts.json': p280,
  'data/showcase/kinds/showers/fields/index.json': p281,
  'data/showcase/kinds/showers/fields/rain/meta.json': p282,
  'data/showcase/kinds/showers/fields/sky/aurora.json': p283,
  'data/showcase/kinds/showers/fields/storms/index.json': p284,
  'data/showcase/kinds/showers/forecast/denver-co.json': p285,
  'data/showcase/kinds/showers/grid/denver-co.json': p286,
  'data/showcase/kinds/showers/hourly/denver-co.json': p287,
  'data/showcase/kinds/showers/manifest.json': p288,
  'data/showcase/kinds/showers/obs/KBJC.json': p289,
  'data/showcase/kinds/showers/obslist/KBJC.json': p290,
  'data/showcase/kinds/showers/points/denver-co.json': p291,
  'data/showcase/kinds/showers/stations/denver-co.json': p292,
  'data/showcase/kinds/smoke/alerts.json': p293,
  'data/showcase/kinds/smoke/fields/index.json': p294,
  'data/showcase/kinds/smoke/fields/rain/meta.json': p295,
  'data/showcase/kinds/smoke/fields/sky/aurora.json': p296,
  'data/showcase/kinds/smoke/fields/storms/index.json': p297,
  'data/showcase/kinds/smoke/forecast/denver-co.json': p298,
  'data/showcase/kinds/smoke/grid/denver-co.json': p299,
  'data/showcase/kinds/smoke/hourly/denver-co.json': p300,
  'data/showcase/kinds/smoke/manifest.json': p301,
  'data/showcase/kinds/smoke/obs/KBJC.json': p302,
  'data/showcase/kinds/smoke/obslist/KBJC.json': p303,
  'data/showcase/kinds/smoke/points/denver-co.json': p304,
  'data/showcase/kinds/smoke/stations/denver-co.json': p305,
  'data/showcase/kinds/snow/alerts.json': p306,
  'data/showcase/kinds/snow/fields/index.json': p307,
  'data/showcase/kinds/snow/fields/rain/meta.json': p308,
  'data/showcase/kinds/snow/fields/sky/aurora.json': p309,
  'data/showcase/kinds/snow/fields/storms/index.json': p310,
  'data/showcase/kinds/snow/forecast/denver-co.json': p311,
  'data/showcase/kinds/snow/grid/denver-co.json': p312,
  'data/showcase/kinds/snow/hourly/denver-co.json': p313,
  'data/showcase/kinds/snow/manifest.json': p314,
  'data/showcase/kinds/snow/obs/KBJC.json': p315,
  'data/showcase/kinds/snow/obslist/KBJC.json': p316,
  'data/showcase/kinds/snow/points/denver-co.json': p317,
  'data/showcase/kinds/snow/stations/denver-co.json': p318,
  'data/showcase/kinds/stars/alerts.json': p319,
  'data/showcase/kinds/stars/fields/index.json': p320,
  'data/showcase/kinds/stars/fields/rain/meta.json': p321,
  'data/showcase/kinds/stars/fields/sky/aurora.json': p322,
  'data/showcase/kinds/stars/fields/storms/index.json': p323,
  'data/showcase/kinds/stars/forecast/denver-co.json': p324,
  'data/showcase/kinds/stars/grid/denver-co.json': p325,
  'data/showcase/kinds/stars/hourly/denver-co.json': p326,
  'data/showcase/kinds/stars/manifest.json': p327,
  'data/showcase/kinds/stars/obs/KBJC.json': p328,
  'data/showcase/kinds/stars/obslist/KBJC.json': p329,
  'data/showcase/kinds/stars/points/denver-co.json': p330,
  'data/showcase/kinds/stars/stations/denver-co.json': p331,
  'data/showcase/kinds/sunny/alerts.json': p332,
  'data/showcase/kinds/sunny/fields/index.json': p333,
  'data/showcase/kinds/sunny/fields/rain/meta.json': p334,
  'data/showcase/kinds/sunny/fields/sky/aurora.json': p335,
  'data/showcase/kinds/sunny/fields/storms/index.json': p336,
  'data/showcase/kinds/sunny/forecast/denver-co.json': p337,
  'data/showcase/kinds/sunny/grid/denver-co.json': p338,
  'data/showcase/kinds/sunny/hourly/denver-co.json': p339,
  'data/showcase/kinds/sunny/manifest.json': p340,
  'data/showcase/kinds/sunny/obs/KBJC.json': p341,
  'data/showcase/kinds/sunny/obslist/KBJC.json': p342,
  'data/showcase/kinds/sunny/points/denver-co.json': p343,
  'data/showcase/kinds/sunny/stations/denver-co.json': p344,
  'data/showcase/kinds/thunderstorm/alerts.json': p345,
  'data/showcase/kinds/thunderstorm/fields/index.json': p346,
  'data/showcase/kinds/thunderstorm/fields/rain/meta.json': p347,
  'data/showcase/kinds/thunderstorm/fields/sky/aurora.json': p348,
  'data/showcase/kinds/thunderstorm/fields/storms/index.json': p349,
  'data/showcase/kinds/thunderstorm/forecast/denver-co.json': p350,
  'data/showcase/kinds/thunderstorm/grid/denver-co.json': p351,
  'data/showcase/kinds/thunderstorm/hourly/denver-co.json': p352,
  'data/showcase/kinds/thunderstorm/manifest.json': p353,
  'data/showcase/kinds/thunderstorm/obs/KBJC.json': p354,
  'data/showcase/kinds/thunderstorm/obslist/KBJC.json': p355,
  'data/showcase/kinds/thunderstorm/points/denver-co.json': p356,
  'data/showcase/kinds/thunderstorm/stations/denver-co.json': p357,
  'data/showcase/kinds/tornado/alerts.json': p358,
  'data/showcase/kinds/tornado/fields/index.json': p359,
  'data/showcase/kinds/tornado/fields/rain/meta.json': p360,
  'data/showcase/kinds/tornado/fields/sky/aurora.json': p361,
  'data/showcase/kinds/tornado/fields/storms/index.json': p362,
  'data/showcase/kinds/tornado/fields/storms/kbou-to-0031/20260618T2254Z.json': p363,
  'data/showcase/kinds/tornado/forecast/denver-co.json': p364,
  'data/showcase/kinds/tornado/grid/denver-co.json': p365,
  'data/showcase/kinds/tornado/hourly/denver-co.json': p366,
  'data/showcase/kinds/tornado/manifest.json': p367,
  'data/showcase/kinds/tornado/obs/KBJC.json': p368,
  'data/showcase/kinds/tornado/obslist/KBJC.json': p369,
  'data/showcase/kinds/tornado/points/denver-co.json': p370,
  'data/showcase/kinds/tornado/stations/denver-co.json': p371,
  'data/showcase/kinds/windy/alerts.json': p372,
  'data/showcase/kinds/windy/fields/index.json': p373,
  'data/showcase/kinds/windy/fields/rain/meta.json': p374,
  'data/showcase/kinds/windy/fields/sky/aurora.json': p375,
  'data/showcase/kinds/windy/fields/storms/index.json': p376,
  'data/showcase/kinds/windy/forecast/denver-co.json': p377,
  'data/showcase/kinds/windy/grid/denver-co.json': p378,
  'data/showcase/kinds/windy/hourly/denver-co.json': p379,
  'data/showcase/kinds/windy/manifest.json': p380,
  'data/showcase/kinds/windy/obs/KBJC.json': p381,
  'data/showcase/kinds/windy/obslist/KBJC.json': p382,
  'data/showcase/kinds/windy/points/denver-co.json': p383,
  'data/showcase/kinds/windy/stations/denver-co.json': p384,
};
export default LIST;
