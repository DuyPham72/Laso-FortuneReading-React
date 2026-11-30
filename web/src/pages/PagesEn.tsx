// The English "Method" and "On reliability" pages (the Vietnamese ones in Pages.tsx are also prerendered).
export function MethodPageEn() {
  return (
    <main className="page">
      <article className="prose">
        <h1>Method</h1>
        <p>NurtuRealm calculates everything in your browser by fixed rules: the same birth details always give the same result. Each result tab has a “How it is calculated” box naming the rules used for your chart.</p>

        <h2>Time and the lunar calendar</h2>
        <ul>
          <li>The lunar calendar follows Hồ Ngọc Đức’s rules: a month starts on the day of the new moon; month 11 holds the winter solstice; in a 13-month year the first month without a principal solar term is the leap month. New moons and solar terms come from the astronomy-engine library, so the calendar holds for any year from 1800 to 2300.</li>
          <li>Vietnam has used the 105°E meridian (UTC+7) since 1968; before that, and in the South until June 1975, the lunar calendar ran on UTC+8. So Tết 1968 fell on 29 January in the North and 30 January in the South. You can choose the calendar in the advanced options.</li>
          <li>Local time in Vietnam follows the IANA time zone database (tzdb): the South used UTC+8 from 1960 to 13 June 1975; the North used UTC+7 from October 1954. Births between 1945 and 1975, or near the 17th parallel, get a warning to check.</li>
          <li>True solar time (off by default) = local time + longitude correction + equation of time. The hour 23:00–23:59 counts as the next day by default.</li>
        </ul>

        <h2>Natal chart</h2>
        <p>Tropical zodiac, geocentric, apparent positions. Planets come from astronomy-engine; tested against the Swiss Ephemeris on 17 charts, the largest difference is under 0.3′ (the Moon 0.06′). Ascendant, Midheaven and Placidus houses are computed directly; above about 66° latitude Placidus is undefined, so Whole Sign is used. Dignities (domicile, exaltation, detriment, fall) follow the classical table for the seven traditional planets; Uranus, Neptune and Pluto only have domicile and detriment by modern rulership. House rulers list both the classical and the modern ruler.</p>

        <h2>Purple Star (Tử Vi)</h2>
        <p>The Vietnamese school. The star-placing rules were ported from the open-source project lasotuvi (after Thiên Lương), with three corrections against the verses (Thai and Dưỡng, Hỏa Linh in Tỵ Dậu Sửu years, Phá Toái), then checked star by star against 40 charts from tuvi.cohoc.net. Points where schools differ are options: the Four Transformations of Canh and Nhâm years, the placing of Khôi Việt, and leap months. The input lunar calendar is always the Vietnamese one. The stems of the 12 palaces follow Ngũ Hổ Độn; the annual chart holds Lưu Thái Tuế, Lưu Lộc Tồn, Lưu Kình Dương, Lưu Đà La, Lưu Thiên Mã and the annual Four Transformations by the year stem. Palace stems and annual stars match iztro on 399 charts.</p>

        <h2>BaZi</h2>
        <p>The Tử Bình school (Four Pillars). The year pillar turns at Lập Xuân (the start of spring) and the month pillar at the first solar term of each month, by the absolute astronomical moment from astronomy-engine. Day and hour pillars follow the local time of the birthplace. The hidden-stem table and the start of the luck pillars (3 days = 1 year) follow the open-source lunar-javascript. On 1,320 charts (random 1901–2099, close to solar-term changes and around midnight), pillars, ten gods, hidden stems and luck pillars match lunar-javascript and tyme4py; year and month pillars match the Sun’s position computed independently with PyEphem. Life stages, void branches, stem combinations, six combinations, clashes and harms match tyme4py and lunar-javascript; three-way combinations, seasonal combinations, punishments and breaks follow the classical tables. The element count, the strong/weak score and the suggested balancing elements are NurtuRealm’s simplification, not taken from one classical book, and are spelled out in the “How it is calculated” box; schools score these differently.</p>

        <h2>Numerology</h2>
        <p>The Pythagorean system (A=1 … I=9). Vietnamese names lose their accents and đ becomes d. The life path adds every digit of the birth date; vowels follow Vietnamese (a, ă, â, e, ê, i, o, ô, ơ, u, ư, y; after removing accents A, E, I, O, U, Y), so Y is always a vowel, as in DUY, NGUYỄN, THÙY; the other letters are consonants. For the name numbers, each part of the name is added and reduced to one digit before the parts are added; the master numbers 11, 22, 33 are kept only in the final sum. Attitude is birth day plus month, reduced to 1–9; maturity is life path plus expression, one digit each. When a number passes through 13, 14, 16 or 19, NurtuRealm writes it as 19/1 and names the karmic debt. Every number shows all its steps. The name chart puts each letter in the cell of its value; the combined chart joins birth date and name. Four pinnacles: month + day, day + year, pinnacle 1 + pinnacle 2, month + year (each part one digit); the first ends at 36 minus the life path, each later one lasts 9 years; the four challenges subtract the same pairs. The balance number adds the initials; the hidden passion is the digit that appears most in the name. The life path method and the letter Y can be changed under “Options for practitioners”.</p>

        <h2>Destiny Matrix</h2>
        <p>The method developed by Natalia Ladini: every point follows from the birth day, month and the digit sum of the year by addition, and any value above 22 has its digits added until it is 22 or less. Every point, including the love and money lines, the chakra table and the age cycle, was checked against 13 charts from bandosao.me.</p>

        <h2>Readings</h2>
        <p>The reading texts were written new for NurtuRealm and tied to each result by fixed rules; no artificial intelligence runs in the app. The Overview tab marks systems as “agreeing” when at least three of them share the same short label set by the writers, and it gives no scores.</p>

        <h2>Sources and licences</h2>
        <ul className="src">
          <li>Lunar calendar algorithm: Hồ Ngọc Đức. Astronomy: astronomy-engine (Don Cross, MIT).</li>
          <li>Testing: Swiss Ephemeris (development only, not distributed), lunar-javascript (6tail, MIT), iztro (MIT), lasotuvi (doanguyen, MIT); reference charts from tuvi.cohoc.net and bandosao.me (made-up birth dates).</li>
          <li>Place names: GeoNames, CC BY 4.0. Time zones: the IANA tz database.</li>
        </ul>
      </article>
    </main>
  );
}

export function ReliabilityPageEn() {
  return (
    <main className="page">
      <article className="prose">
        <h1>On reliability</h1>
        <p>Astrology, Purple Star, BaZi, numerology and the Destiny Matrix are cultural traditions with a history and meaning for many people. NurtuRealm calculates them exactly by each tradition’s rules. Calculating the rules correctly does not mean these systems can predict personality or the future.</p>

        <h2>What research says</h2>
        <ul>
          <li>In 1985 Shawn Carlson ran a double-blind experiment published in <i>Nature</i>: astrologers could not match birth charts to the right personality profiles better than chance.</li>
          <li>Geoffrey Dean and colleagues reviewed hundreds of empirical studies across a century and found no predictive power beyond chance.</li>
          <li>A large study by Hartmann, Reuter and Nyborg (2006) of more than 15,000 people found no link between birth date and personality or intelligence.</li>
          <li>The Barnum or Forer effect (Forer, 1949): people tend to find a general description “very true of me”. So the feeling that something fits is not evidence.</li>
        </ul>

        <h2>Why NurtuRealm makes no frightening predictions</h2>
        <p>Belief can affect people for real. A study by Phillips and colleagues in <i>The Lancet</i> (1993) suggests that people who believed their birth year was tied to an illness fared worse when they had that illness. So NurtuRealm does not speak of illness, accidents or “bad years”, gives no advice on money, health, legal matters, marriage or separation, and shows no “accuracy” figures.</p>

        <h2>How to use NurtuRealm</h2>
        <p>Take the results as a mirror for reflection, a way into a culture, or simply for fun. When several systems “agree”, it is a prompt to think further, not a confirmation.</p>

        <h2>References</h2>
        <ul className="src">
          <li>Carlson, S. (1985). A double-blind test of astrology. <i>Nature</i>, 318, 419–425.</li>
          <li>Dean, G., Mather, A., Nias, D. &amp; Smit, R. (2022). <i>Understanding Astrology: A critical review of a thousand empirical studies 1900–2020</i>.</li>
          <li>Forer, B. R. (1949). The fallacy of personal validation. <i>Journal of Abnormal and Social Psychology</i>, 44, 118–123.</li>
          <li>Hartmann, P., Reuter, M. &amp; Nyborg, H. (2006). The relationship between date of birth and individual differences in personality and general intelligence. <i>Personality and Individual Differences</i>, 40, 1349–1362.</li>
          <li>Phillips, D. P., Ruth, T. E. &amp; Wagner, L. M. (1993). Psychology and survival. <i>The Lancet</i>, 342, 1142–1145.</li>
        </ul>
      </article>
    </main>
  );
}
