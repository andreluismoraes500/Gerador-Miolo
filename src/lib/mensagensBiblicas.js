// Mensagens bíblicas para as páginas da agenda: temas, sorteio fixo (sempre a mesma ordem) e versículos do usuário.
// Os textos seguem a redação tradicional de Almeida; a pessoa pode colocar os versículos da Bíblia que preferir em "Meus versículos".
import { VERSICULOS_BIBLICOS } from "../utils/versiculos";
import { tl } from "../i18n";

export const TEMAS_MB = [
  { id: "fe", nome: tl("Fé") }, { id: "esperanca", nome: tl("Esperança") }, { id: "amor", nome: tl("Amor") }, { id: "paz", nome: tl("Paz") },
  { id: "forca", nome: tl("Força e coragem") }, { id: "sabedoria", nome: tl("Sabedoria") }, { id: "gratidao", nome: tl("Gratidão e louvor") },
  { id: "familia", nome: tl("Família e lar") }, { id: "proposito", nome: tl("Propósito e trabalho") }, { id: "perdao", nome: tl("Graça e perdão") },
  { id: "mais", nome: tl("Salmos e outras mensagens") },
];

const V = [
  ["fe", "Hebreus 11:1", "Ora, a fé é a certeza de coisas que se esperam, a convicção de fatos que se não veem."],
  ["fe", "2 Coríntios 5:7", "Porque andamos por fé e não por vista."],
  ["fe", "Mateus 17:20", "Se tiverdes fé como um grão de mostarda, nada vos será impossível."],
  ["fe", "Marcos 9:23", "Tudo é possível ao que crê."],
  ["fe", "Romanos 10:17", "A fé vem pelo ouvir, e o ouvir pela palavra de Cristo."],
  ["fe", "Mateus 21:22", "Tudo quanto pedirdes em oração, crendo, recebereis."],
  ["fe", "Hebreus 11:6", "Sem fé é impossível agradar a Deus."],
  ["fe", "Lucas 1:37", "Porque para Deus nada é impossível."],
  ["fe", "Efésios 2:8", "Porque pela graça sois salvos, mediante a fé; e isto não vem de vós, é dom de Deus."],
  ["fe", "Gálatas 2:20", "Já estou crucificado com Cristo; e vivo, não mais eu, mas Cristo vive em mim."],
  ["fe", "Marcos 11:24", "Tudo o que pedirdes em oração, crede que recebestes, e tê-lo-eis."],
  ["fe", "Tiago 1:6", "Peça-o, porém, com fé, em nada duvidando."],
  ["fe", "Romanos 1:17", "O justo viverá da fé."],
  ["fe", "Salmos 56:3", "No dia em que eu temer, confiarei em ti."],
  ["esperanca", "Jeremias 29:11", "Porque eu bem sei os pensamentos que tenho a vosso respeito, diz o Senhor; pensamentos de paz, e não de mal, para vos dar o fim que esperais."],
  ["esperanca", "Romanos 15:13", "O Deus da esperança vos encha de todo o gozo e paz no vosso crer, para que abundeis em esperança."],
  ["esperanca", "Romanos 12:12", "Alegrai-vos na esperança, sede pacientes na tribulação, perseverai na oração."],
  ["esperanca", "Salmos 42:11", "Por que estás abatida, ó minha alma? Espera em Deus, pois ainda o louvarei."],
  ["esperanca", "Lamentações 3:22-23", "As misericórdias do Senhor não têm fim; renovam-se cada manhã. Grande é a tua fidelidade."],
  ["esperanca", "Isaías 40:31", "Os que esperam no Senhor renovarão as suas forças; subirão com asas como águias."],
  ["esperanca", "Hebreus 10:23", "Retenhamos firmes a confissão da nossa esperança, porque fiel é o que prometeu."],
  ["esperanca", "Romanos 8:28", "Sabemos que todas as coisas contribuem juntamente para o bem daqueles que amam a Deus."],
  ["esperanca", "Salmos 31:24", "Esforçai-vos, e ele fortalecerá o vosso coração, vós todos que esperais no Senhor."],
  ["esperanca", "Isaías 43:19", "Eis que faço uma coisa nova; agora sairá à luz; porventura não a percebereis?"],
  ["esperanca", "Salmos 62:5", "Alma minha, espera somente em Deus, porque dele vem a minha esperança."],
  ["esperanca", "Provérbios 23:18", "Certamente há bom futuro, e a tua esperança não será frustrada."],
  ["esperanca", "Romanos 5:5", "A esperança não confunde, porque o amor de Deus está derramado em nossos corações."],
  ["esperanca", "Salmos 130:5", "Aguardo o Senhor; a minha alma o aguarda, e espero na sua palavra."],
  ["amor", "1 Coríntios 13:4", "O amor é paciente, o amor é bondoso; não arde em ciúmes, não se ufana, não se ensoberbece."],
  ["amor", "1 Coríntios 13:13", "Agora, pois, permanecem a fé, a esperança e o amor, estes três; porém o maior destes é o amor."],
  ["amor", "1 João 4:8", "Aquele que não ama não conhece a Deus, pois Deus é amor."],
  ["amor", "1 João 4:19", "Nós amamos porque ele nos amou primeiro."],
  ["amor", "João 3:16", "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna."],
  ["amor", "João 13:34", "Novo mandamento vos dou: que vos ameis uns aos outros; como eu vos amei, que também vós uns aos outros vos ameis."],
  ["amor", "Colossenses 3:14", "Acima de tudo, revesti-vos do amor, que é o vínculo da perfeição."],
  ["amor", "1 Pedro 4:8", "Sobretudo, tende ardente amor uns para com os outros, porque o amor cobre multidão de pecados."],
  ["amor", "Provérbios 17:17", "Em todo o tempo ama o amigo, e na angústia se faz o irmão."],
  ["amor", "Romanos 5:8", "Mas Deus prova o seu amor para conosco em que Cristo morreu por nós, sendo nós ainda pecadores."],
  ["amor", "1 João 3:18", "Filhinhos, não amemos de palavra, nem da boca para fora, mas de fato e de verdade."],
  ["amor", "Cantares 8:7", "As muitas águas não podem apagar este amor, nem os rios afogá-lo."],
  ["amor", "Jeremias 31:3", "Com amor eterno te amei; por isso, com benignidade te atraí."],
  ["amor", "Gálatas 5:13", "Servi-vos uns aos outros pelo amor."],
  ["paz", "João 14:27", "Deixo-vos a paz, a minha paz vos dou; não vo-la dou como o mundo a dá. Não se turbe o vosso coração."],
  ["paz", "Filipenses 4:6-7", "Não andeis ansiosos de coisa alguma; e a paz de Deus, que excede todo o entendimento, guardará os vossos corações em Cristo Jesus."],
  ["paz", "Isaías 26:3", "Tu, Senhor, guardarás em perfeita paz aquele cujo propósito está firme em ti, porque confia em ti."],
  ["paz", "Salmos 29:11", "O Senhor dará força ao seu povo; o Senhor abençoará o seu povo com paz."],
  ["paz", "Colossenses 3:15", "E a paz de Cristo, para a qual também fostes chamados em um corpo, domine em vosso coração."],
  ["paz", "João 16:33", "Tenho-vos dito isto para que em mim tenhais paz. No mundo tereis aflições; mas tende bom ânimo, eu venci o mundo."],
  ["paz", "Salmos 4:8", "Em paz me deito e logo adormeço, porque só tu, Senhor, me fazes repousar seguro."],
  ["paz", "Números 6:24-26", "O Senhor te abençoe e te guarde; o Senhor faça resplandecer o seu rosto sobre ti e tenha misericórdia de ti; o Senhor sobre ti levante o seu rosto e te dê a paz."],
  ["paz", "Mateus 11:28", "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei."],
  ["paz", "2 Tessalonicenses 3:16", "O Senhor da paz vos dê continuamente a paz em todas as circunstâncias."],
  ["paz", "Romanos 12:18", "Se for possível, quanto depender de vós, vivei em paz com todos os homens."],
  ["paz", "Salmos 119:165", "Muita paz têm os que amam a tua lei, e para eles não há tropeço."],
  ["forca", "Josué 1:9", "Não to mandei eu? Sê forte e corajoso; não temas, nem te espantes, porque o Senhor, teu Deus, é contigo por onde quer que andares."],
  ["forca", "Filipenses 4:13", "Tudo posso naquele que me fortalece."],
  ["forca", "Isaías 41:10", "Não temas, porque eu sou contigo; não te assombres, porque eu sou o teu Deus; eu te fortaleço e te ajudo."],
  ["forca", "Salmos 28:7", "O Senhor é a minha força e o meu escudo; nele o meu coração confia, e fui socorrido."],
  ["forca", "Neemias 8:10", "A alegria do Senhor é a vossa força."],
  ["forca", "Deuteronômio 31:6", "Sede fortes e corajosos; não temais, nem vos espanteis, porque o Senhor, vosso Deus, é quem vai convosco."],
  ["forca", "Salmos 46:1", "Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia."],
  ["forca", "Êxodo 14:14", "O Senhor pelejará por vós, e vós vos calareis."],
  ["forca", "2 Coríntios 12:9", "A minha graça te basta, porque o poder se aperfeiçoa na fraqueza."],
  ["forca", "2 Timóteo 1:7", "Deus não nos deu espírito de covardia, mas de poder, de amor e de moderação."],
  ["forca", "Isaías 40:29", "Dá força ao cansado e multiplica as forças ao que não tem vigor."],
  ["forca", "Salmos 18:2", "O Senhor é a minha rocha, e o meu lugar forte, e o meu libertador."],
  ["forca", "Efésios 6:10", "Fortalecei-vos no Senhor e na força do seu poder."],
  ["forca", "1 Coríntios 16:13", "Vigiai, estai firmes na fé, portai-vos varonilmente, fortalecei-vos."],
  ["sabedoria", "Provérbios 3:5-6", "Confia no Senhor de todo o teu coração e não te estribes no teu próprio entendimento. Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas."],
  ["sabedoria", "Provérbios 9:10", "O temor do Senhor é o princípio da sabedoria, e o conhecimento do Santo é o entendimento."],
  ["sabedoria", "Tiago 1:5", "Se algum de vós tem falta de sabedoria, peça-a a Deus, que a todos dá liberalmente."],
  ["sabedoria", "Provérbios 16:3", "Confia ao Senhor as tuas obras, e os teus desígnios serão estabelecidos."],
  ["sabedoria", "Provérbios 4:7", "A sabedoria é a coisa principal; adquire, pois, a sabedoria; sim, com tudo o que possuis adquire o entendimento."],
  ["sabedoria", "Provérbios 22:6", "Ensina a criança no caminho em que deve andar, e, ainda quando for velho, não se desviará dele."],
  ["sabedoria", "Provérbios 15:1", "A resposta branda desvia o furor, mas a palavra dura suscita a ira."],
  ["sabedoria", "Provérbios 16:9", "O coração do homem planeja o seu caminho, mas o Senhor lhe dirige os passos."],
  ["sabedoria", "Eclesiastes 3:1", "Tudo tem o seu tempo determinado, e há tempo para todo propósito debaixo do céu."],
  ["sabedoria", "Provérbios 18:21", "A morte e a vida estão no poder da língua."],
  ["sabedoria", "Provérbios 27:17", "Como o ferro com o ferro se afia, assim o homem afia o rosto do seu amigo."],
  ["sabedoria", "Salmos 119:105", "Lâmpada para os meus pés é a tua palavra e luz para o meu caminho."],
  ["sabedoria", "Provérbios 19:21", "Muitos propósitos há no coração do homem, mas o conselho do Senhor permanecerá."],
  ["sabedoria", "Provérbios 11:25", "A alma generosa prosperará, e quem dá a beber será dessedentado."],
  ["gratidao", "1 Tessalonicenses 5:18", "Em tudo dai graças, porque esta é a vontade de Deus em Cristo Jesus para convosco."],
  ["gratidao", "Salmos 100:4", "Entrai por suas portas com ação de graças e em seus átrios com louvor; louvai-o e bendizei o seu nome."],
  ["gratidao", "Salmos 107:1", "Louvai ao Senhor, porque ele é bom, porque a sua misericórdia dura para sempre."],
  ["gratidao", "Colossenses 3:17", "Tudo o que fizerdes, por palavras ou por obras, fazei-o em nome do Senhor Jesus, dando por ele graças a Deus Pai."],
  ["gratidao", "Salmos 118:24", "Este é o dia que o Senhor fez; regozijemo-nos e alegremo-nos nele."],
  ["gratidao", "Salmos 103:2", "Bendize, ó minha alma, ao Senhor, e não te esqueças de nenhum de seus benefícios."],
  ["gratidao", "Salmos 9:1", "Louvarei ao Senhor de todo o meu coração; contarei todas as tuas maravilhas."],
  ["gratidao", "Salmos 34:1", "Bendirei ao Senhor em todo o tempo; o seu louvor estará continuamente na minha boca."],
  ["gratidao", "Colossenses 4:2", "Perseverai na oração, velando nela com ação de graças."],
  ["gratidao", "Salmos 92:1", "Bom é louvar ao Senhor e cantar louvores ao teu nome, ó Altíssimo."],
  ["gratidao", "2 Coríntios 9:15", "Graças a Deus pelo seu dom inefável."],
  ["gratidao", "Salmos 136:1", "Rendei graças ao Senhor, porque ele é bom, porque a sua benignidade dura para sempre."],
  ["gratidao", "Salmos 150:6", "Tudo quanto tem fôlego louve ao Senhor. Aleluia!"],
  ["familia", "Josué 24:15", "Eu e a minha casa serviremos ao Senhor."],
  ["familia", "Salmos 127:1", "Se o Senhor não edificar a casa, em vão trabalham os que a edificam."],
  ["familia", "Salmos 127:3", "Herança do Senhor são os filhos, e o fruto do ventre, uma recompensa."],
  ["familia", "Efésios 6:1-2", "Filhos, obedecei a vossos pais no Senhor, porque isto é justo. Honra a teu pai e a tua mãe."],
  ["familia", "Provérbios 31:30", "Enganosa é a graça e vã a formosura, mas a mulher que teme ao Senhor, essa será louvada."],
  ["familia", "Salmos 133:1", "Oh! Como é bom e agradável viverem unidos os irmãos!"],
  ["familia", "Provérbios 18:22", "Quem achou uma esposa achou o bem e alcançou a benevolência do Senhor."],
  ["familia", "Efésios 4:32", "Sede uns para com os outros benignos, misericordiosos, perdoando-vos uns aos outros, como também Deus vos perdoou em Cristo."],
  ["familia", "Provérbios 24:3-4", "Com sabedoria se edifica a casa, e com a inteligência ela se firma; e pelo conhecimento se encherão as câmaras de todos os bens preciosos e agradáveis."],
  ["familia", "Deuteronômio 6:6-7", "Estas palavras que hoje te ordeno estarão no teu coração; e as ensinarás a teus filhos."],
  ["familia", "Eclesiastes 4:9", "Melhor é serem dois do que um, porque têm melhor paga do seu trabalho."],
  ["familia", "Colossenses 3:20", "Filhos, obedecei a vossos pais em tudo, porque isto é agradável ao Senhor."],
  ["familia", "Provérbios 14:1", "A mulher sábia edifica a sua casa."],
  ["proposito", "Colossenses 3:23", "Tudo quanto fizerdes, fazei-o de todo o coração, como ao Senhor e não aos homens."],
  ["proposito", "Efésios 2:10", "Pois somos feitura sua, criados em Cristo Jesus para as boas obras, as quais Deus preparou para que andássemos nelas."],
  ["proposito", "Mateus 5:16", "Assim brilhe também a vossa luz diante dos homens, para que vejam as vossas boas obras e glorifiquem a vosso Pai que está nos céus."],
  ["proposito", "Gálatas 6:9", "E não nos cansemos de fazer o bem, porque a seu tempo ceifaremos, se não desfalecermos."],
  ["proposito", "1 Coríntios 15:58", "Sede firmes e constantes, sempre abundantes na obra do Senhor, sabendo que o vosso trabalho não é vão no Senhor."],
  ["proposito", "Filipenses 1:6", "Aquele que começou boa obra em vós há de completá-la até ao dia de Cristo Jesus."],
  ["proposito", "Salmos 37:4", "Agrada-te do Senhor, e ele satisfará os desejos do teu coração."],
  ["proposito", "Salmos 37:5", "Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará."],
  ["proposito", "Salmos 90:17", "Seja sobre nós a graça do Senhor, nosso Deus, e confirma sobre nós a obra das nossas mãos."],
  ["proposito", "Mateus 6:33", "Buscai, pois, em primeiro lugar, o seu reino e a sua justiça, e todas estas coisas vos serão acrescentadas."],
  ["proposito", "Provérbios 10:4", "A mão dos diligentes enriquece."],
  ["proposito", "Jeremias 1:5", "Antes que te formasse no ventre te conheci, e antes que saísses da madre te santifiquei."],
  ["proposito", "Romanos 12:11", "No zelo não sejais remissos; sede fervorosos de espírito, servindo ao Senhor."],
  ["proposito", "Eclesiastes 9:10", "Tudo quanto te vier à mão para fazer, faze-o com todas as tuas forças."],
  ["perdao", "Colossenses 3:13", "Suportai-vos uns aos outros e perdoai-vos mutuamente; assim como o Senhor vos perdoou, assim fazei vós também."],
  ["perdao", "1 João 1:9", "Se confessarmos os nossos pecados, ele é fiel e justo para nos perdoar os pecados e nos purificar de toda injustiça."],
  ["perdao", "Salmos 103:12", "Quanto está longe o Oriente do Ocidente, assim afasta de nós as nossas transgressões."],
  ["perdao", "Mateus 6:14", "Se perdoardes aos homens as suas ofensas, também vosso Pai celestial vos perdoará."],
  ["perdao", "Isaías 1:18", "Ainda que os vossos pecados sejam como a escarlata, eles se tornarão brancos como a neve."],
  ["perdao", "Lucas 6:37", "Não julgueis, e não sereis julgados; não condeneis, e não sereis condenados; perdoai, e sereis perdoados."],
  ["perdao", "Salmos 51:10", "Cria em mim, ó Deus, um coração puro, e renova em mim um espírito inabalável."],
  ["perdao", "Romanos 8:1", "Portanto, agora nenhuma condenação há para os que estão em Cristo Jesus."],
  ["perdao", "Salmos 86:5", "Pois tu, Senhor, és bom e pronto a perdoar, e abundante em benignidade para todos os que te invocam."],
  ["perdao", "2 Coríntios 5:17", "Se alguém está em Cristo, nova criatura é; as coisas antigas já passaram; eis que tudo se fez novo."],
  ["perdao", "Efésios 1:7", "Em quem temos a redenção, pelo seu sangue, a remissão dos pecados, segundo a riqueza da sua graça."],
  ["perdao", "Miqueias 7:18", "Quem é Deus semelhante a ti, que perdoa a iniquidade e esquece a transgressão do restante da sua herança?"],
  ["mais", "Salmos 23:1", "O Senhor é o meu pastor; nada me faltará."],
  ["mais", "Salmos 121:1-2", "Elevo os olhos para os montes: de onde me vem o socorro? O meu socorro vem do Senhor, que fez os céus e a terra."],
  ["mais", "Salmos 91:1", "Aquele que habita no esconderijo do Altíssimo, à sombra do Onipotente descansará."],
  ["mais", "Salmos 37:3", "Confia no Senhor e faze o bem; habitarás na terra e te alimentarás da verdade."],
  ["mais", "Salmos 55:22", "Lança o teu cuidado sobre o Senhor, e ele te sustentará."],
  ["mais", "Salmos 139:14", "Louvo-te porque de modo assombrosamente maravilhoso fui formado."],
  ["mais", "Salmos 16:11", "Na tua presença há plenitude de alegria; à tua direita há delícias perpetuamente."],
  ["mais", "Salmos 119:11", "Escondi a tua palavra no meu coração, para eu não pecar contra ti."],
  ["mais", "Salmos 121:7", "O Senhor te guardará de todo o mal; guardará a tua alma."],
  ["mais", "Salmos 73:26", "A minha carne e o meu coração desfalecem, mas Deus é a fortaleza do meu coração e a minha porção para sempre."],
  ["mais", "Salmos 145:18", "Perto está o Senhor de todos os que o invocam, de todos os que o invocam em verdade."],
  ["mais", "Salmos 27:14", "Espera no Senhor, anima-te, e ele fortalecerá o teu coração; espera, pois, no Senhor."],
  ["mais", "Isaías 41:13", "Porque eu, o Senhor, teu Deus, te tomo pela tua mão direita e te digo: Não temas, eu te ajudo."],
  ["mais", "Mateus 28:20", "Eis que estou convosco todos os dias, até à consumação dos séculos."],
  ["mais", "João 8:12", "Eu sou a luz do mundo; quem me segue não andará em trevas, mas terá a luz da vida."],
  ["mais", "João 14:6", "Eu sou o caminho, e a verdade, e a vida; ninguém vem ao Pai senão por mim."],
  ["mais", "Mateus 7:7", "Pedi, e dar-se-vos-á; buscai, e achareis; batei, e abrir-se-vos-á."],
  ["mais", "Provérbios 3:6", "Reconhece-o em todos os teus caminhos, e ele endireitará as tuas veredas."],
  ["mais", "Mateus 5:14", "Vós sois a luz do mundo; não se pode esconder uma cidade situada sobre um monte."],
  ["mais", "Gálatas 5:22", "O fruto do Espírito é: amor, alegria, paz, longanimidade, benignidade, bondade, fidelidade, mansidão, domínio próprio."],
  ["mais", "Romanos 8:31", "Se Deus é por nós, quem será contra nós?"],
  ["mais", "Romanos 8:38-39", "Nem a morte, nem a vida, nem coisa alguma poderá separar-nos do amor de Deus, que está em Cristo Jesus, nosso Senhor."],
  ["mais", "Filipenses 4:19", "O meu Deus, segundo a sua riqueza em glória, há de suprir em Cristo Jesus todas as vossas necessidades."],
  ["mais", "1 Pedro 5:7", "Lançando sobre ele toda a vossa ansiedade, porque ele tem cuidado de vós."],
  ["mais", "Mateus 6:34", "Não vos inquieteis, pois, com o dia de amanhã, porque o dia de amanhã cuidará de si mesmo."],
  ["mais", "Hebreus 13:8", "Jesus Cristo é o mesmo, ontem, e hoje, e eternamente."],
  ["mais", "Apocalipse 21:5", "Eis que faço novas todas as coisas."],
  ["mais", "Tiago 4:8", "Chegai-vos a Deus, e ele se chegará a vós."],
  ["mais", "Provérbios 3:24", "Quando te deitares, não terás medo; deitar-te-ás, e o teu sono será suave."],
  ["mais", "Salmos 90:12", "Ensina-nos a contar os nossos dias, para que alcancemos coração sábio."],
  ["mais", "Zacarias 4:6", "Não por força nem por violência, mas pelo meu Espírito, diz o Senhor dos Exércitos."],
  ["mais", "Sofonias 3:17", "O Senhor, teu Deus, está no meio de ti, poderoso para salvar-te; ele se deleitará em ti com alegria."],
];

const comoItem = (t, r, x) => ({ tema: t, ref: r, texto: x });
const dosExistentes = () => VERSICULOS_BIBLICOS.map((s) => {
  const m = String(s).match(/^(.*?)\s*\(([^()]+)\)\s*$/);
  return m ? comoItem("mais", m[2], m[1]) : comoItem("mais", "", String(s));
});
export function meusVersiculos(txt) {
  return String(txt || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.match(/^(.*?)\s*[(—–-]\s*([^()—–]*?\d[^()—–]*?)\)?\s*$/);
    return m && m[1] ? comoItem("meus", m[2].trim(), m[1].replace(/^["“]|["”]$/g, "").trim()) : comoItem("meus", "", l);
  });
}

function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

let cache = { chave: "", lista: [] };
// Lista final de mensagens, na ordem em que aparecem na agenda (fixa para a mesma configuração).
export function listaMensagens(cfg) {
  const sel = cfg.mbTemas || {};
  const chave = JSON.stringify([sel, cfg.mbMeus, cfg.mbSoMeus, cfg.mbOrdem, cfg.ano]);
  if (cache.chave === chave) return cache.lista;
  const meus = meusVersiculos(cfg.mbMeus);
  let base = [];
  if (!cfg.mbSoMeus || !meus.length) {
    const ativos = TEMAS_MB.filter((t) => sel[t.id] !== false).map((t) => t.id);
    base = V.map((v) => comoItem(...v)).filter((v) => ativos.includes(v.tema));
    if (sel.mais !== false) base = base.concat(dosExistentes().filter((e) => !V.some((v) => v[2].slice(0, 40) === e.texto.slice(0, 40))));
  }
  let lista = base.concat(cfg.mbSoMeus ? [] : meus);
  if (cfg.mbSoMeus && meus.length) lista = meus;
  if (cfg.mbOrdem !== "sequencia") { // embaralha sem repetir (semente fixa = o ano)
    const r = mulberry(Number(cfg.ano) || 2026);
    lista = lista.map((v) => [r(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  }
  cache = { chave, lista };
  return lista;
}
export const mensagemDaPagina = (cfg, i) => { const l = listaMensagens(cfg); return l.length ? l[i % l.length] : null; };
