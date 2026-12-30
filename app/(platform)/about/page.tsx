import Image from "next/image";

import logo from "@/assets/logo.svg";
import Layout from "@/components/layout";
import styles from "./about.module.css";
import { TextLink } from "@/components/ui/text-link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Par mums",
  description: "Programme.lv ir programmēšanas uzdevumu arhīvs skolēniem, studentiem un skolotājiem. Mērķi, vēsture un saziņa.",
};

function Content() {
	return (
		<>
			<br />
			<h1><Image alt="programme.lv" height={38} priority src={logo} width={264} /></h1>
			<p className="mt-2 text-xl text-default-600">Domā tik un tā.</p>
			<br />

			<p className={styles.p}>
				Programme.lv ir programmēšanas uzdevumu arhīvs. Tajā ir gan īsi uzdevumi iesācējiem,
				gan Latvijas informātikas olimpiādes valsts kārtas uzdevumi.
				Mūsu mērķis ir sniegt iespēju
				skolēniem un studentiem risināt kvalitatīvus, interesantus uzdevumus,
				kā arī atbalstīt augsti godājamos skolotājus un pasniedzējus.
			</p>
			<br />
			<p className={styles.p}>
				Mākslīgais intelekts tev uzrakstīs risinājumu, ja palūgsi.
				Taču dators uzvarēja pasaules šaha čempionu jau 1997. gadā, un cilvēki tik un tā spēlē šahu.
				Sēnes var nopirkt tirgū, bet cilvēki tik un tā iet sēņot.
			</p>
			<br />
			<p className={styles.p}>
				Ja katru atbildi prasa mākslīgajam intelektam, kļūst grūtāk iztikt bez tā.
				Tāpēc pamēģini atrisināt <TextLink href="/tasks/tornisdivi">šo 2002. gada olimpiādes uzdevumu</TextLink>.
				Neviens no 72 valsts kārtas dalībniekiem to neatrisināja.
			</p>
			<br />
			<h3 className={styles.h3}>Mūsu mērķi</h3>
			<ul className={styles.ul}>
				<li>Palīdzēt tiem, kas labprāt mācītos, bet nezina ko</li>
				<li>Samazināt barjeras iesācējiem, spiežot pirmos taustiņus programmēšanā</li>
				<li>Arhivēt, uzturēt un publicēt olimpiāžu uzdevumus</li>
				<li>Atbalstīt skolotājus ar rīkiem uzdevumu veidošanai un meklēšanai</li>
				<li>Veicināt kopienu, organizējot konkursus un pasākumus</li>
			</ul>
			<br />
			<h3 className={styles.h3}>Iecerētās funkcijas</h3>
			<ul className={styles.ul}>
				<li>Atbalsts populārākajām programmēšanas valodām</li>
				<li>Daļēji pareizu risinājumu atbalsts ar apakšuzdevumiem</li>
				<li>Rīki savu uzdevumu veidošanai pasniedzējiem</li>
				<li>Mācību stundas tēmai atbilstošu uzdevumu meklēšana</li>
				<li>Iebūvēts koda redaktors tepat pārlūkprogrammā</li>
			</ul>
			<br />
			<h3 className={styles.h3}>Vēsture</h3>
			<dl className={styles.years}>
				<dt>1986</dt>
				<dd>Bērnu avīze „Pionieris” solīja, ka dators drīz ienāks dzīvokļos un pildīs daļu skolēnu mājasdarbu, un tā arī notika</dd>
				<dt>2001</dt>
				<dd>LIIS (Latvijas Izglītības Informatizācijas Sistēma) ietvaros tapa risinājumu pārbaudes serveris <TextLink href="http://olimps.lio.lv/" target="_blank">olimps.lv</TextLink>!</dd>
				<dt>2014</dt>
				<dd>Jānis Gruzis bakalaura darbā rakstīja par skolēniem, kuri „labprāt mācītos, bet nezina ko”, un rudenī kopā ar nelielu komandu izveidoja <TextLink href="https://clevercode.lv" target="_blank">CleverCode.lv</TextLink>, ko aktīvi uzturēja līdz ~2021. gadam</dd>
				<dt>2018</dt>
				<dd>Programme.lv autors, toreiz skolēns Gulbenē, atklāja CleverCode.lv un patstāvīgi aizrāvās ar programmēšanas uzdevumiem</dd>
				{/* <dt>2022</dt><dd>Autors Krišjānis Petručeņa, strādājot kā skolotājs, saskārās ar grūtībām atrast uzdevumus, ko uzdot skolēniem</dd> */}
				<dt>2022</dt>
				<dd>Autors Krišjānis Petručeņa kopā ar Veroniku Lohmanovu un Raivi Ieviņu sāka veidot programme.lv</dd>
				<dt>2025</dt>
				<dd>Krišjānis to prezentēja kā savu kvalifikācijas darbu Latvijas Universitātē un turpina pie tā strādāt</dd>
			</dl>
			<br />
			<h3 className={styles.h3}>Paldies</h3>
			<ul className={styles.ul}>
				<li>Jānim Gruzim par CleverCode.lv izveidi un uzturēšanu. Tīmekļa vietne ir bijis milzīgs ieguvums visai Latvijai</li>
				<li>Raivim Ieviņam, <TextLink href="https://pps.lv" target="_blank">PPS</TextLink> direktoram, un Veronikai Lohmanovai par iedvesmošanu, atbalstu un idejām</li>
				<li>Mārtiņam Opmanim par aktīvu Latvijas Informātikas olimpiādes (<TextLink href="https://lio.lv" target="_blank">LIO</TextLink>) organizēšanu un atļauju publicēt uzdevumus</li>
				<li>Elīzai Bergai par uzdevumu ilustrāciju gleznošanu dzīvīgākai lietotājpieredzei. Tās (gandrīz visas) nav &quot;ģenerētas&quot;</li>
			</ul>
			<br />
			<h3 className={styles.h3}>Saziņa</h3>
			<p className={styles.p}>
				Ja jums ir jautājumi vai ieteikumi, lūdzu rakstīt.
				Esmu atvērts jaunām idejām un sadarbībai.
				<br />
				Epasts: krisjanispetrucena at džī mail punkts com
			</p>
			<br />
			<h3 className={styles.h3}>Ieteiktās saites</h3>
			<p className={styles.p}>
				<TextLink href="https://clevercode.lv" target="_blank">clevercode.lv</TextLink>{" | "}
				<TextLink href="https://lio.lv/" target="_blank">lio.lv</TextLink>{" | "}
				<TextLink href="https://codeforces.com/" target="_blank">codeforces.com</TextLink>{" | "}
				<TextLink href="https://usaco.guide/" target="_blank">usaco.guide</TextLink>{" | "}
				<TextLink href="https://www.hackerrank.com/" target="_blank">hackerrank.com</TextLink>{" | "}
				<TextLink href="https://www.nms.lu.lv/" target="_blank">nms.lu.lv</TextLink>{" | "}
				<TextLink href="https://cp-algorithms.com/index.html" target="_blank">cp-algorithms.com</TextLink>
			</p>
			<br />

		</>
	);
}
export default function AboutPage() {
	return (
		<Layout active="about">
			<div className="py-2">
				<Content />
			</div>
		</Layout>
	);
} 