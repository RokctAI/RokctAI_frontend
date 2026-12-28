/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

// The countries that usesticks.com's sign-up offers. The one a person picks decides their business's money, clock, tax
// and the rules its Sticks go by. Until 27 December 2026 nobody was asked, and every business was made as a South
// African one, in rand.
//
// Each line: the two letters, the name as the hub's Country list has it, and the money its Currency list has for it (""
// where it has none: such a business keeps its books in US dollars). tests/test_sign_up_countries.py holds the lines
// against the hub's own lists. Places without people of their own aren't here.

const LINES = `
AF|Afghanistan|AFN
AX|Åland Islands|EUR
AL|Albania|ALL
DZ|Algeria|DZD
AS|American Samoa|
AD|Andorra|EUR
AO|Angola|KZ
AI|Anguilla|XCD
AG|Antigua and Barbuda|XCD
AR|Argentina|ARS
AM|Armenia|AMD
AW|Aruba|AWG
AU|Australia|AUD
AT|Austria|EUR
AZ|Azerbaijan|
BS|Bahamas|BSD
BH|Bahrain|BHD
BD|Bangladesh|BDT
BB|Barbados|BBD
BY|Belarus|
BE|Belgium|EUR
BZ|Belize|BZD
BJ|Benin|XOF
BM|Bermuda|BMD
BT|Bhutan|BTN
BO|Bolivia, Plurinational State of|BOB
BQ|Bonaire, Sint Eustatius and Saba|
BA|Bosnia and Herzegovina|BAM
BW|Botswana|BWP
BR|Brazil|BRL
IO|British Indian Ocean Territory|
BN|Brunei Darussalam|BND
BG|Bulgaria|BGN
BF|Burkina Faso|XOF
BI|Burundi|BIF
KH|Cambodia|KHR
CM|Cameroon|XAF
CA|Canada|CAD
CV|Cape Verde|CVE
KY|Cayman Islands|KYD
CF|Central African Republic|XAF
TD|Chad|XAF
CL|Chile|CLP
CN|China|CNY
CX|Christmas Island|AUD
CC|Cocos (Keeling) Islands|AUD
CO|Colombia|COP
KM|Comoros|KMF
CG|Congo|XAF
CD|Congo, The Democratic Republic of the|CDF
CK|Cook Islands|NZD
CR|Costa Rica|CRC
HR|Croatia|HRK
CU|Cuba|CUP
CW|Curaçao|
CY|Cyprus|CYP
CZ|Czech Republic|CZK
DK|Denmark|DKK
DJ|Djibouti|DJF
DM|Dominica|XCD
DO|Dominican Republic|DOP
EC|Ecuador|
EG|Egypt|EGP
SV|El Salvador|USD
GQ|Equatorial Guinea|XAF
ER|Eritrea|ERN
EE|Estonia|EUR
ET|Ethiopia|ETB
FK|Falkland Islands (Malvinas)|FKP
FO|Faroe Islands|DKK
FJ|Fiji|FJD
FI|Finland|EUR
FR|France|EUR
GF|French Guiana|EUR
PF|French Polynesia|
GA|Gabon|XAF
GM|Gambia|GMD
GE|Georgia|
DE|Germany|EUR
GH|Ghana|GHS
GI|Gibraltar|GIP
GR|Greece|EUR
GL|Greenland|DKK
GD|Grenada|XCD
GP|Guadeloupe|EUR
GU|Guam|
GT|Guatemala|GTQ
GG|Guernsey|GBP
GN|Guinea|GNF
GW|Guinea-Bissau|XOF
GY|Guyana|GYD
HT|Haiti|HTG
VA|Holy See (Vatican City State)|EUR
HN|Honduras|HNL
HK|Hong Kong|HKD
HU|Hungary|HUF
IS|Iceland|ISK
IN|India|INR
ID|Indonesia|IDR
IR|Iran|IRR
IQ|Iraq|IQD
IE|Ireland|EUR
IM|Isle of Man|GBP
IL|Israel|ILS
IT|Italy|EUR
CI|Ivory Coast|XOF
JM|Jamaica|JMD
JP|Japan|JPY
JE|Jersey|GBP
JO|Jordan|JOD
KZ|Kazakhstan|KZT
KE|Kenya|KES
KI|Kiribati|AUD
KP|Korea, Democratic Peoples Republic of|KPW
KR|Korea, Republic of|KRW
XK|Kosovo|EUR
KW|Kuwait|KWD
KG|Kyrgyzstan|KGS
LA|Lao Peoples Democratic Republic|LAK
LV|Latvia|LVL
LB|Lebanon|LBP
LS|Lesotho|LSL
LR|Liberia|LRD
LY|Libya|LYD
LI|Liechtenstein|CHF
LT|Lithuania|LTL
LU|Luxembourg|EUR
MO|Macao|MOP
MK|Macedonia|MKD
MG|Madagascar|
MW|Malawi|MWK
MY|Malaysia|MYR
MV|Maldives|MVR
ML|Mali|XOF
MT|Malta|EUR
MH|Marshall Islands|
MQ|Martinique|EUR
MR|Mauritania|MRO
MU|Mauritius|MUR
YT|Mayotte|EUR
MX|Mexico|MXN
FM|Micronesia, Federated States of|
MD|Moldova, Republic of|MDL
MC|Monaco|EUR
MN|Mongolia|MNT
ME|Montenegro|EUR
MS|Montserrat|XCD
MA|Morocco|MAD
MZ|Mozambique|MZN
MM|Myanmar|MMK
NA|Namibia|NAD
NR|Nauru|AUD
NP|Nepal|NPR
NL|Netherlands|EUR
NC|New Caledonia|
NZ|New Zealand|NZD
NI|Nicaragua|NIO
NE|Niger|XOF
NG|Nigeria|NGN
NU|Niue|NZD
NF|Norfolk Island|AUD
MP|Northern Mariana Islands|
NO|Norway|NOK
OM|Oman|OMR
PK|Pakistan|PKR
PW|Palau|
PS|Palestinian Territory, Occupied|ILS
PA|Panama|
PG|Papua New Guinea|PGK
PY|Paraguay|PYG
PE|Peru|PEN
PH|Philippines|PHP
PN|Pitcairn|NZD
PL|Poland|PLN
PT|Portugal|EUR
PR|Puerto Rico|
QA|Qatar|QAR
RE|Réunion|EUR
RO|Romania|RON
RU|Russian Federation|RUB
RW|Rwanda|RWF
BL|Saint Barthélemy|EUR
SH|Saint Helena, Ascension and Tristan da Cunha|SHP
KN|Saint Kitts and Nevis|XCD
LC|Saint Lucia|XCD
MF|Saint Martin (French part)|EUR
PM|Saint Pierre and Miquelon|EUR
VC|Saint Vincent and the Grenadines|XCD
WS|Samoa|WST
SM|San Marino|EUR
ST|Sao Tome and Principe|STD
SA|Saudi Arabia|SAR
SN|Senegal|XOF
RS|Serbia|RSD
SC|Seychelles|SCR
SL|Sierra Leone|SLL
SG|Singapore|SGD
SX|Sint Maarten (Dutch part)|
SK|Slovakia|EUR
SI|Slovenia|EUR
SB|Solomon Islands|SBD
SO|Somalia|SOS
ZA|South Africa|ZAR
SS|South Sudan|
ES|Spain|EUR
LK|Sri Lanka|LKR
SD|Sudan|SDG
SR|Suriname|SRD
SJ|Svalbard and Jan Mayen|NOK
SZ|Swaziland|SZL
SE|Sweden|SEK
CH|Switzerland|CHF
SY|Syria|SYP
TW|Taiwan|TWD
TJ|Tajikistan|
TZ|Tanzania|TZS
TH|Thailand|THB
TL|Timor-Leste|
TG|Togo|XOF
TK|Tokelau|NZD
TO|Tonga|TOP
TT|Trinidad and Tobago|TTD
TN|Tunisia|TND
TR|Türkiye|TRY
TM|Turkmenistan|TMT
TC|Turks and Caicos Islands|
TV|Tuvalu|AUD
UG|Uganda|UGX
UA|Ukraine|UAH
AE|United Arab Emirates|AED
GB|United Kingdom|GBP
US|United States|USD
UY|Uruguay|UYU
UZ|Uzbekistan|UZS
VU|Vanuatu|VUV
VE|Venezuela, Bolivarian Republic of|VEF
VN|Vietnam|VND
VG|Virgin Islands, British|
VI|Virgin Islands, U.S.|
WF|Wallis and Futuna|
EH|Western Sahara|MAD
YE|Yemen|YER
ZM|Zambia|ZMW
ZW|Zimbabwe|ZWL
`;

/** The money of a country that the hub has no currency for. */
const NO_MONEY_KNOWN = "USD";

export interface SignUpCountry {
  /** Two letters: KE. */
  code: string;
  /** The hub's name for it: Kenya. */
  name: string;
  /** The money its businesses keep their books in: KES. */
  currency: string;
}

export const SIGN_UP_COUNTRIES: readonly SignUpCountry[] = LINES.trim().split("\n").map((line) => {
  const [code, name, currency] = line.split("|");
  return { code, name, currency: currency || NO_MONEY_KNOWN };
});

/** The country with these two letters, or null when we don't offer it. */
export const signUpCountry = (code: string | null | undefined): SignUpCountry | null =>
  SIGN_UP_COUNTRIES.find((c) => c.code === code) ?? null;
