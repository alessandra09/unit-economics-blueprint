/* Portrait of the author as a halftone. Skin, hair and top are separate layers.
   In a layer a letter is one dot (a to t, small to large) and a number skips that many empty places.
   Rows are offset by half a step, like a printed screen. Each layer is cut to a smooth outline,
   so its edge does not follow the grid. */
(function () {
  'use strict';
  const COLS = 144, ROWS = 144, STEP = Math.sqrt(3) / 2;
  const LAYERS = [
    { color: '#fff', base: 0, outline: `M18.5 117.1Q17.9 117.3 17.3 117.7Q16.7 118.0 16.1 118.4Q15.5 118.7 14.9 119.0Q14.3 119.4 13.7 119.7Q13.1 120.1 12.5 120.4Q11.9 120.7 11.2 121.1Q10.6 121.4 10.0 121.7Q9.4 121.9 8.8 122.2Q8.3 122.4 7.8 122.9Q7.3 123.4 6.9 124.0Q6.6 124.6 6.4 125.1Q6.3 125.6 6.7 125.7Q7.1 125.8 7.7 125.8Q8.3 125.8 8.9 125.8Q9.5 125.8 10.1 125.8Q10.7 125.8 11.4 125.8Q12.0 125.8 12.6 125.8Q13.2 125.8 13.8 125.8Q14.4 125.8 15.0 125.8Q15.6 125.8 16.2 125.8Q16.8 125.8 17.4 125.8Q18.1 125.8 18.7 125.8Q19.3 125.8 19.9 125.8Q20.5 125.8 21.1 125.8Q21.7 125.8 22.3 125.8Q22.8 125.7 22.9 125.4Q23.1 125.0 22.9 124.4Q22.6 123.8 22.4 123.2Q22.2 122.6 21.9 122.0Q21.7 121.4 21.4 120.8Q21.2 120.2 21.0 119.6Q20.7 119.0 20.5 118.4Q20.3 117.7 20.0 117.3Q19.7 116.9 19.4 116.8Q19.1 116.8 18.5 117.1ZM118.6 106.8Q118.4 107.2 118.4 107.8Q118.4 108.4 118.4 109.1Q118.4 109.7 118.4 110.3Q118.4 110.9 118.4 111.5Q118.3 112.1 118.3 112.7Q118.3 113.3 118.3 113.9Q118.3 114.5 118.4 115.1Q118.4 115.8 118.4 116.4Q118.4 117.0 118.5 117.6Q118.5 118.2 118.5 118.8Q118.6 119.4 118.6 120.0Q118.6 120.6 118.6 121.2Q118.7 121.8 118.7 122.5Q118.7 123.1 118.8 123.7Q118.8 124.3 118.9 124.8Q119.0 125.4 119.4 125.6Q119.7 125.8 120.4 125.8Q121.0 125.8 121.6 125.8Q122.2 125.8 122.8 125.8Q123.4 125.8 124.0 125.8Q124.6 125.8 125.2 125.8Q125.8 125.8 126.4 125.8Q127.1 125.8 127.7 125.8Q128.3 125.8 128.9 125.8Q129.5 125.8 130.1 125.8Q130.7 125.8 131.3 125.8Q131.9 125.8 132.5 125.8Q133.1 125.8 133.8 125.8Q134.4 125.8 135.0 125.8Q135.6 125.8 136.2 125.8Q136.8 125.8 137.4 125.8Q137.9 125.7 138.2 125.4Q138.4 125.0 138.3 124.4Q138.2 123.8 138.1 123.2Q138.0 122.6 137.8 122.0Q137.7 121.4 137.5 120.8Q137.3 120.2 137.0 119.6Q136.7 119.0 136.4 118.4Q136.0 117.7 135.6 117.1Q135.2 116.5 134.8 115.9Q134.3 115.3 133.7 114.7Q133.1 114.1 132.5 113.6Q131.9 113.1 131.3 112.7Q130.7 112.2 130.1 111.9Q129.5 111.5 128.9 111.2Q128.3 110.9 127.7 110.7Q127.1 110.4 126.4 110.0Q125.8 109.7 125.2 109.4Q124.6 109.0 124.0 108.7Q123.4 108.4 122.8 108.0Q122.2 107.7 121.6 107.4Q121.0 107.1 120.4 106.7Q119.7 106.4 119.3 106.4Q118.8 106.3 118.6 106.8ZM72.3 20.2Q71.7 20.3 71.1 20.4Q70.4 20.5 69.8 20.8Q69.2 21.0 68.6 21.2Q68.0 21.4 67.4 21.6Q66.8 21.9 66.2 22.1Q65.6 22.3 65.0 22.5Q64.4 22.6 63.7 22.8Q63.1 23.1 62.6 23.5Q62.1 23.9 61.7 24.5Q61.3 25.1 60.9 25.8Q60.6 26.4 60.3 27.0Q59.9 27.6 59.6 28.2Q59.3 28.8 58.9 29.4Q58.6 30.0 58.3 30.6Q57.9 31.2 57.6 31.8Q57.3 32.5 57.0 33.1Q56.8 33.7 56.6 34.3Q56.3 34.9 56.1 35.5Q55.9 36.1 55.7 36.7Q55.5 37.3 55.3 37.9Q55.2 38.5 55.0 39.2Q54.8 39.8 54.6 40.4Q54.4 41.0 54.1 41.6Q53.9 42.2 53.7 42.8Q53.4 43.4 53.2 44.0Q52.9 44.6 52.6 45.2Q52.3 45.9 52.0 46.5Q51.6 47.1 51.4 47.7Q51.1 48.3 51.0 48.9Q50.8 49.5 50.8 50.1Q50.7 50.7 50.7 51.3Q50.7 52.0 50.7 52.6Q50.7 53.2 50.7 53.8Q50.7 54.4 50.7 55.0Q50.7 55.6 50.7 56.2Q50.7 56.8 50.7 57.4Q50.7 58.0 50.7 58.7Q50.7 59.3 50.7 59.9Q50.7 60.5 50.7 61.1Q50.7 61.7 50.7 62.3Q50.7 62.9 50.7 63.5Q50.7 64.1 50.7 64.7Q50.7 65.4 50.7 66.0Q50.7 66.6 50.8 67.2Q50.8 67.8 50.8 68.4Q50.9 69.0 51.0 69.6Q51.0 70.2 51.1 70.8Q51.2 71.4 51.2 72.1Q51.3 72.7 51.4 73.3Q51.4 73.9 51.5 74.5Q51.6 75.1 51.6 75.7Q51.7 76.3 51.8 76.9Q51.8 77.5 51.9 78.1Q52.0 78.8 52.0 79.4Q52.0 80.0 52.0 80.6Q52.0 81.2 52.0 81.8Q51.9 82.4 51.9 83.0Q51.8 83.6 51.7 84.2Q51.6 84.8 51.6 85.5Q51.5 86.1 51.4 86.7Q51.3 87.3 51.3 87.9Q51.2 88.5 51.1 89.1Q51.0 89.7 51.0 90.3Q50.9 90.9 50.8 91.6Q50.7 92.2 50.7 92.8Q50.6 93.4 50.6 94.0Q50.5 94.6 50.7 95.1Q50.8 95.6 51.3 96.1Q51.7 96.5 52.3 97.0Q52.9 97.6 53.6 98.1Q54.2 98.7 54.8 99.1Q55.4 99.4 56.0 99.6Q56.6 99.8 57.2 100.0Q57.8 100.2 58.4 100.4Q59.0 100.5 59.6 100.7Q60.3 100.9 60.9 101.1Q61.5 101.3 62.1 101.4Q62.7 101.6 63.3 101.7Q63.9 101.8 64.5 101.8Q65.1 101.9 65.7 102.0Q66.4 102.0 67.0 102.1Q67.6 102.1 68.2 102.2Q68.8 102.3 69.4 102.3Q70.0 102.4 70.6 102.4Q71.2 102.4 71.8 102.3Q72.4 102.2 73.1 102.1Q73.7 102.0 74.3 101.9Q74.9 101.8 75.5 101.7Q76.1 101.6 76.7 101.5Q77.3 101.4 77.9 101.2Q78.5 101.0 79.1 100.7Q79.8 100.4 80.4 100.0Q81.0 99.7 81.6 99.3Q82.2 99.0 82.7 98.6Q83.3 98.1 83.8 97.5Q84.3 96.9 84.5 96.3Q84.6 95.7 84.5 95.1Q84.3 94.5 84.2 93.9Q84.2 93.3 84.2 92.7Q84.2 92.0 84.3 91.4Q84.3 90.8 84.3 90.2Q84.4 89.6 84.4 89.0Q84.4 88.4 84.5 87.8Q84.6 87.2 84.8 86.6Q85.0 86.0 85.3 85.3Q85.7 84.7 86.1 84.1Q86.6 83.5 87.0 82.9Q87.4 82.3 87.8 81.7Q88.3 81.1 88.7 80.5Q89.1 79.9 89.5 79.3Q90.0 78.6 90.3 78.0Q90.6 77.4 90.8 76.8Q91.0 76.2 91.2 75.6Q91.4 75.0 91.5 74.4Q91.7 73.8 91.9 73.2Q92.0 72.6 92.2 71.9Q92.4 71.3 92.5 70.7Q92.7 70.1 92.9 69.5Q93.0 68.9 93.2 68.3Q93.4 67.7 93.5 67.1Q93.7 66.5 93.8 65.9Q94.0 65.2 94.1 64.6Q94.2 64.0 94.3 63.4Q94.4 62.8 94.4 62.2Q94.5 61.6 94.6 61.0Q94.6 60.4 94.7 59.8Q94.8 59.2 94.8 58.5Q94.9 57.9 95.0 57.3Q95.0 56.7 95.1 56.1Q95.2 55.5 95.2 54.9Q95.3 54.3 95.4 53.7Q95.4 53.1 95.5 52.4Q95.6 51.8 95.6 51.2Q95.7 50.6 95.8 50.0Q95.8 49.4 95.9 48.8Q95.9 48.2 95.9 47.6Q95.9 47.0 95.8 46.4Q95.8 45.7 95.7 45.1Q95.6 44.5 95.5 43.9Q95.4 43.3 95.3 42.7Q95.2 42.1 95.2 41.5Q95.1 40.9 95.0 40.3Q94.9 39.7 94.8 39.0Q94.7 38.4 94.6 37.8Q94.5 37.2 94.4 36.6Q94.3 36.0 94.2 35.4Q94.0 34.8 93.8 34.2Q93.5 33.6 93.1 33.0Q92.7 32.3 92.4 31.7Q92.0 31.1 91.6 30.5Q91.2 29.9 90.8 29.3Q90.4 28.7 90.0 28.1Q89.6 27.5 89.2 26.9Q88.9 26.3 88.4 25.7Q88.0 25.1 87.4 24.6Q86.8 24.1 86.2 23.7Q85.6 23.3 85.0 23.0Q84.4 22.6 83.8 22.3Q83.2 21.9 82.6 21.6Q82.0 21.3 81.4 21.0Q80.8 20.7 80.1 20.6Q79.5 20.5 78.9 20.4Q78.3 20.3 77.7 20.3Q77.1 20.3 76.5 20.2Q75.9 20.2 75.3 20.1Q74.7 20.1 74.0 20.1Q73.4 20.1 73.2 20.1Q72.9 20.1 72.3 20.2Z`, dots: `
3381jjjkhijigfed130jjiiklllkjkifebe125ikjjjjjklmmmlmllkhch122dchkkklk
kklmmnooooooomeh119ccikkklkkllmnnnoonoooppode118cdjjkjjjkllmnooo
ooonnooqrl1c115ddijjkllllmmnnooooooooppqrrcg115efjkklmllmmmnnooo
oooppppppqsmm113ehjjkklmmmnnnnooooopppppqrqqrsq113fgjjjlmmmnnnnn
oopopoppppqqqqrrss111egjjklmmmmnnnnoooppppqqqqrrqrrqts111egjjjkl
mmmmnoooooppppqprqrsrrqrrst109efjijklmnmnooooooppqppqqqrsrssrr
rtt109dfjjjkllmmmnnnooooppqppqrrrrrrrrrrtt107cdjjjjkllmnnnooooop
pppqqrrssrqrrrrrtt107ccijjkkllmnnooooooopppqqrrrsssrsrrrsts105ba
iijkkklmmnoonnooopppqqrqrrssrrrrrsstr106aijijkkkmnnoonnooppppp
prrqqrrrrrrrrrstq104cgiiijkllmnoooooopoopqpqqqqrrrrrrrrsstrp104a
diijjklllnooooooopopqqprqqrrrrrrrrssstk105hhijllmmnnoopoonpqop
qqqqqqrrrrrrsssstto105ghjiiknoponooppopqqpqqqqqqossrrrssttstk104
chgb2adiopoooooppqporpqrqqtttttrnlrtttj104af2abbaaadjmopoppqpo
qrqrqqqsstokhhhmttgd103b1bceedbbbbdekooopqpprqqqpojkjhkkjljktt
106bhjmmnlhddcccglnnooprrqqolhghehlpssrmtda103hkllooppmjhfdcejln
nnqqqqnjihilnqrtttttt111aeillkjhffhkmnorrqommnnnpqsrokgfga105cde
cb5afigghkmnrtrplkjihea4bddbcb102ajhggfbbceefc3eghknptqkhhic2a
edbdfinsba101ddeccaabbhjkkdgc2gkloqklpoa1bhnnjccefjnhbj101a11hre5
hoojrte1ahhebelfkmmstttr100ca10ale1bd2cnlqm2cg7kkqtptt101daeb8dcb
bbeid7ee3ehob1aostktq100gedca2h4ab1bdgia6ldca1a1tmihprtrim102fed
d2cdb1acbaafhhk6rjcfb1aodclmqttmj101fhfff1fheeccbcdgggj2jto1cs
nkihjikiorrstsll102lighdcigfedcccdfgic1fpss1rpljiikpmmsssstnm100
c1mhhhbhihgeeedcdhhg1cmotl1tljklmqpkssssstnn100ak1liifdkjihfee
eghih2ilpteatnklnpqjqsrsstpo100ij1mkkdikjigeeghiiia1jinqt1ftpm
mormpssssttn101fii1nkkcljihggiiiii2iiloqtcctrpnppltsrrsttn99cgi
k1mlhekjhhhjjiih2gijmpqsg1tspppkqrrrsttb101ggjj1mmcijiiijjjje2
gijlnpprn1stqpllrrsstt1e99efgil1dncjjijijjj2agiiknnpqts1jtrpi
prrttl1h101ffhjkf1ddllkllja1fbghhilnoqrttj1mtlotttm1it100dfghijl
h2bdd3ffcghijonnprtolrf1afkib1gtts101ffhhijlmlb1bdiieadhhiglmn
ptttldfilkggkstttt100ceghhhiijkhcaaa2ciiheefjmqrnspmotttttttss
sr101eeghiiiijjjifeddfijheedfinommtompqssssrrssq100afghhihijijih
gfedgifedfeejmnnptjlorrrrrrrrn102bfhiiiihhijhgfeedfd3adejlafon
jlorrrrrrroo101eghiiiiiiihfeeegfca2ddchoa1ipmjlpqrqpqqro102bfhih
iiiiijihgghhgb1egfcgqtkmrqolmopqqqrrq102dghiiihhjjjkkjkjhheehi
miotrprrrolnoqqqqrpp102aeghihhhhjllllllkiihijonkrsrqrrrolnpqqq
rqn102cfghiihhijkkkkkkljiijnrlnsrrrrrromoopqrti104dhghihhhiihjkj
jkjjiimrqlorrrrrrromooqqsnm102aggghhhhggghiiiijiiilprljnpqrrrr
snnnpqrtp102d1bhghhhhgffhhiiijjjiiikoknqpqssrqrnopqrtr101a2egggh
hffeghhhjkidcccbeijkiikqtrqqnoprst103c2gghhhggefgefheaaaaacbcd
fghhgiplpnppqstt104bhhhggggdda8ab3eedfdcagnoqqrtt106dghgggggcccb
5aabbaacedfgeqlklqqrtt106ehhhhgheefhgbbcbeeffffgiillkssmkpqrst
107afhggggeeffggbbbbhefgffilnomqrqlmpqrtt105aafgggffefffefdabbdd
ffdfnijmpqqpnoqrts107abffffffefffeeecbacefdeghjnppppoopqts107acf
ffffeffffeddbaabcdffhjnopopoppqtt109adfffffffffeeedeefechiikmo
ooppppqtt109bdfffffggffgghjkkklnpppnooppppprss111aeeffffgfggghhj
jjlnprrsqqppppprss112dffffggggghhijkmnoqrrsrpppqqsr115bffffffggg
hhikllmoqstrqpqqrtg115acfffffffggggjllmnprqqqqqrm116aaabdffeefff
fffhklkmnpppppqjf114aaaabbdfeffeefegjliklnpopppqi116aabbcbcefffe
eeeghjijmnnnprto110a4aaaabdbbcdfgfeefggghjkmoqrssq110a1aaaaaabab
dbcecbegiiiijklnpqrrrsq111aaaaaabbabdbdghihgijkpqqrrrrrrrsr111aa
aaaaabbaddbehlnklklnqqqqqrrrrsr110aaaaaaabbbbedbfjmnnmlmpqqrrr
rrrrr112caaaabbbbbcfcchlmnoonpqqqrrrrrrsr110bbbbaabbbbbdfcdjlnno
opqqrrrrrrrsr112bbbbbbbbcbbffcfknnnooqqrrrrrrrssr108a1cbbbbbbbcc
bcgechlnnooqqrrrrrrrrsrp109a1bbbbbbbbcdbegddimnnopqqrrrrqrrssl
m108aabbbbbbccddcfgefjmnnopqrrrrrrrssom111abbcbbbccdbdgfehlmnpqq
rrrrrrrssro111bbbcbcccddbegffiklnppqqrrrrrsspp114bbccccceccfgfgj
kloppqrrrsssqq116bbbccdecdgggikmnoqqrrrsrpq121cccedcegghjmnnpqqr
rrpq124ddccfgghjlmopqrrrq132ghjlmnop620po141opnn141nnmnnn137mlmmnnoo137lmm
nnnooo134mmmnnonnooo134mmmnnnonoooo131mmmmnnnoonnnoo131mmmmnnnnonnno
oo128mmmmnmmnnnnnnoop129lmmmmmmnnnnnooppp126llmmmmmmnnnnoopppq27egh
97llmmmmnnnnnnopppqq24fafi97llmmmmmnnnnnopppqqq23iieiih97lmmmmmmm
nnnopppppqq20jiiijiii96mmmmmmmnnnnnopppqqqq19jkjjijkkjj96mmmmmnn
nnnnopppqqqqq16jjijjjjkjjkk96mmmmmmnmmnnopqqqqqqq14kjjjjjkjjjii
jl96mmmmmmmmnnnoppqqrrqq13kkjjjjjjjjiiijj96mllmmmmmmnnoppqqrqqq
13lkjjjkkjjiiiiikj95lllllmmmmmnoppqqrrrrr11lkkjjkkjiiihiiijj95ll
lllmmmmnnoppqqrqqrr5` },
    { color: '#efe0c6', base: 0.2, outline: `M62.2 7.3Q61.6 7.6 61.0 7.9Q60.4 8.3 59.8 8.7Q59.2 9.2 58.5 9.6Q57.9 10.0 57.3 10.4Q56.7 10.8 56.1 11.2Q55.5 11.6 54.9 12.2Q54.3 12.7 53.7 13.3Q53.1 13.8 52.5 14.5Q51.9 15.1 51.3 15.7Q50.8 16.3 50.2 16.9Q49.6 17.5 49.1 18.1Q48.5 18.7 48.0 19.3Q47.4 19.9 46.9 20.5Q46.4 21.2 46.0 21.8Q45.5 22.4 45.2 23.0Q44.8 23.6 44.4 24.2Q44.1 24.8 43.7 25.4Q43.4 26.0 43.1 26.6Q42.8 27.2 42.5 27.9Q42.3 28.5 42.0 29.1Q41.7 29.7 41.5 30.3Q41.2 30.9 41.0 31.5Q40.7 32.1 40.4 32.7Q40.2 33.3 39.9 34.0Q39.7 34.6 39.5 35.2Q39.3 35.8 39.0 36.4Q38.8 37.0 38.6 37.6Q38.4 38.2 38.2 38.8Q38.0 39.4 37.9 40.0Q37.7 40.7 37.6 41.3Q37.4 41.9 37.3 42.5Q37.1 43.1 36.9 43.7Q36.8 44.3 36.6 44.9Q36.4 45.5 36.2 46.1Q36.0 46.7 35.8 47.4Q35.6 48.0 35.5 48.6Q35.3 49.2 35.2 49.8Q35.0 50.4 34.8 51.0Q34.6 51.6 34.5 52.2Q34.3 52.8 34.2 53.4Q34.0 54.1 33.9 54.7Q33.7 55.3 33.5 55.9Q33.4 56.5 33.2 57.1Q33.0 57.7 32.8 58.3Q32.6 58.9 32.4 59.5Q32.3 60.1 32.1 60.8Q32.0 61.4 31.8 62.0Q31.7 62.6 31.5 63.2Q31.4 63.8 31.3 64.4Q31.1 65.0 31.0 65.6Q30.8 66.2 30.7 66.8Q30.5 67.5 30.3 68.1Q30.2 68.7 30.0 69.3Q29.9 69.9 29.7 70.5Q29.6 71.1 29.5 71.7Q29.4 72.3 29.3 72.9Q29.1 73.6 29.0 74.2Q28.9 74.8 28.7 75.4Q28.6 76.0 28.5 76.6Q28.3 77.2 28.2 77.8Q28.0 78.4 27.9 79.0Q27.7 79.6 27.5 80.3Q27.4 80.9 27.1 81.5Q26.9 82.1 26.7 82.7Q26.5 83.3 26.3 83.9Q26.1 84.5 25.9 85.1Q25.7 85.7 25.5 86.3Q25.4 87.0 25.2 87.6Q25.0 88.2 24.9 88.8Q24.7 89.4 24.5 90.0Q24.3 90.6 24.1 91.2Q23.9 91.8 23.8 92.4Q23.6 93.0 23.4 93.7Q23.3 94.3 23.1 94.9Q22.9 95.5 22.7 96.1Q22.5 96.7 22.3 97.3Q22.1 97.9 21.9 98.5Q21.7 99.1 21.4 99.7Q21.2 100.4 21.0 101.0Q20.8 101.6 20.5 102.2Q20.3 102.8 20.0 103.4Q19.8 104.0 19.5 104.6Q19.2 105.2 18.8 105.8Q18.5 106.4 18.2 107.1Q17.8 107.7 17.4 108.3Q17.1 108.9 16.7 109.5Q16.3 110.1 15.9 110.7Q15.5 111.3 15.1 111.9Q14.7 112.5 14.3 113.2Q13.9 113.8 13.6 114.4Q13.2 115.0 12.9 115.6Q12.5 116.2 12.1 116.8Q11.7 117.4 11.3 118.0Q10.9 118.6 10.4 119.2Q10.0 119.9 9.6 120.5Q9.2 121.1 9.4 121.4Q9.5 121.7 10.1 121.5Q10.6 121.3 11.2 121.0Q11.9 120.6 12.5 120.3Q13.1 119.9 13.7 119.6Q14.3 119.3 14.9 118.9Q15.5 118.6 16.1 118.2Q16.7 117.9 17.3 117.6Q17.9 117.2 18.6 116.9Q19.2 116.6 19.8 116.2Q20.4 115.9 21.0 115.5Q21.6 115.2 22.2 114.9Q22.8 114.5 23.4 114.2Q24.0 113.8 24.6 113.5Q25.3 113.2 25.9 112.8Q26.5 112.5 27.1 112.2Q27.7 111.8 28.3 111.5Q28.9 111.1 29.5 110.8Q30.1 110.5 30.7 110.1Q31.3 109.8 32.0 109.4Q32.6 109.1 33.2 108.9Q33.8 108.6 34.4 108.6Q35.0 108.7 35.6 109.1Q36.2 109.5 36.8 110.0Q37.4 110.6 37.9 111.2Q38.4 111.8 38.7 112.4Q39.0 113.0 39.2 113.6Q39.4 114.2 39.5 114.8Q39.7 115.4 39.9 116.0Q40.1 116.6 40.3 117.2Q40.5 117.9 40.7 118.5Q40.9 119.1 41.0 119.7Q41.2 120.3 41.4 120.9Q41.6 121.5 41.8 122.1Q42.0 122.7 42.1 123.3Q42.3 124.0 42.4 124.5Q42.5 125.1 42.9 125.5Q43.2 125.8 43.8 125.8Q44.4 125.8 45.0 125.8Q45.6 125.8 46.0 125.6Q46.5 125.4 46.6 124.8Q46.8 124.3 46.9 123.7Q47.0 123.1 47.1 122.5Q47.2 121.8 47.3 121.2Q47.4 120.6 47.5 120.0Q47.6 119.4 47.7 118.8Q47.8 118.2 48.0 117.6Q48.1 117.0 48.2 116.4Q48.3 115.8 48.4 115.1Q48.5 114.5 48.6 113.9Q48.6 113.3 48.7 112.7Q48.8 112.1 48.8 111.5Q48.9 110.9 49.0 110.3Q49.0 109.7 49.1 109.1Q49.2 108.4 49.2 107.8Q49.3 107.2 49.3 106.6Q49.4 106.0 49.5 105.4Q49.5 104.8 49.6 104.2Q49.6 103.6 49.7 103.0Q49.7 102.4 49.8 101.7Q49.8 101.1 49.9 100.5Q50.0 99.9 50.0 99.3Q50.1 98.7 50.1 98.1Q50.2 97.5 50.2 96.9Q50.3 96.3 50.3 95.6Q50.4 95.0 50.4 94.4Q50.5 93.8 50.5 93.2Q50.6 92.6 50.7 92.0Q50.7 91.4 50.8 90.8Q50.9 90.2 50.9 89.6Q51.0 88.9 51.1 88.3Q51.2 87.7 51.2 87.1Q51.3 86.5 51.4 85.9Q51.5 85.3 51.6 84.7Q51.6 84.1 51.7 83.5Q51.8 82.9 51.8 82.2Q51.9 81.6 51.9 81.0Q52.0 80.4 51.9 79.8Q51.9 79.2 51.8 78.6Q51.8 78.0 51.7 77.4Q51.6 76.8 51.6 76.2Q51.5 75.5 51.4 74.9Q51.4 74.3 51.3 73.7Q51.2 73.1 51.2 72.5Q51.1 71.9 51.0 71.3Q51.0 70.7 50.9 70.1Q50.8 69.5 50.8 68.8Q50.7 68.2 50.7 67.6Q50.6 67.0 50.6 66.4Q50.6 65.8 50.6 65.2Q50.6 64.6 50.6 64.0Q50.6 63.4 50.6 62.8Q50.6 62.1 50.6 61.5Q50.6 60.9 50.6 60.3Q50.6 59.7 50.6 59.1Q50.6 58.5 50.6 57.9Q50.6 57.3 50.6 56.7Q50.6 56.0 50.6 55.4Q50.6 54.8 50.6 54.2Q50.6 53.6 50.6 53.0Q50.6 52.4 50.6 51.8Q50.6 51.2 50.6 50.6Q50.7 50.0 50.8 49.3Q50.9 48.7 51.1 48.1Q51.3 47.5 51.6 46.9Q51.9 46.3 52.2 45.7Q52.5 45.1 52.8 44.5Q53.1 43.9 53.4 43.3Q53.7 42.6 53.9 42.0Q54.1 41.4 54.3 40.8Q54.5 40.2 54.7 39.6Q54.9 39.0 55.1 38.4Q55.3 37.8 55.5 37.2Q55.7 36.6 55.9 35.9Q56.1 35.3 56.3 34.7Q56.5 34.1 56.8 33.5Q57.0 32.9 57.3 32.3Q57.6 31.7 57.9 31.1Q58.3 30.5 58.6 29.9Q58.9 29.2 59.3 28.6Q59.6 28.0 59.9 27.4Q60.2 26.8 60.6 26.2Q60.9 25.6 61.3 25.0Q61.6 24.4 62.1 23.8Q62.6 23.3 63.2 23.0Q63.8 22.7 64.4 22.5Q65.0 22.3 65.6 22.2Q66.2 22.0 66.8 21.7Q67.5 21.5 68.1 21.3Q68.7 21.1 69.3 20.8Q69.9 20.6 70.5 20.4Q71.1 20.3 71.7 20.2Q72.3 20.0 72.9 20.0Q73.6 20.0 74.2 20.0Q74.8 20.0 75.4 20.0Q76.0 20.1 76.6 20.1Q77.2 20.2 77.8 20.2Q78.4 20.2 79.0 20.3Q79.6 20.4 80.3 20.5Q80.9 20.6 81.5 20.9Q82.1 21.2 82.7 21.6Q83.3 21.9 83.9 22.2Q84.5 22.6 85.1 22.9Q85.7 23.3 86.3 23.7Q87.0 24.0 87.5 24.5Q88.1 25.0 88.5 25.6Q89.0 26.3 89.4 26.9Q89.7 27.5 90.1 28.1Q90.5 28.7 90.9 29.3Q91.3 29.9 91.7 30.5Q92.1 31.1 92.5 31.7Q92.9 32.3 93.2 33.0Q93.6 33.6 93.9 34.2Q94.1 34.8 94.3 35.4Q94.5 36.0 94.6 36.6Q94.6 37.2 94.7 37.8Q94.8 38.4 94.9 39.0Q95.0 39.7 95.1 40.3Q95.2 40.9 95.3 41.5Q95.4 42.1 95.4 42.7Q95.5 43.3 95.6 43.9Q95.7 44.5 95.8 45.1Q95.9 45.7 96.0 46.4Q96.0 47.0 96.0 47.6Q96.0 48.2 96.0 48.8Q95.9 49.4 95.9 50.0Q95.8 50.6 95.7 51.2Q95.7 51.8 95.6 52.4Q95.5 53.1 95.5 53.7Q95.4 54.3 95.3 54.9Q95.3 55.5 95.2 56.1Q95.1 56.7 95.1 57.3Q95.0 57.9 94.9 58.5Q94.9 59.2 94.8 59.8Q94.7 60.4 94.7 61.0Q94.6 61.6 94.6 62.2Q94.5 62.8 94.4 63.4Q94.3 64.0 94.2 64.6Q94.1 65.2 94.0 65.9Q93.8 66.5 93.6 67.1Q93.5 67.7 93.3 68.3Q93.1 68.9 93.0 69.5Q92.8 70.1 92.6 70.7Q92.5 71.3 92.3 71.9Q92.1 72.6 92.0 73.2Q91.8 73.8 91.6 74.4Q91.5 75.0 91.3 75.6Q91.1 76.2 90.9 76.8Q90.7 77.4 90.4 78.0Q90.1 78.6 89.6 79.3Q89.2 79.9 88.8 80.5Q88.4 81.1 87.9 81.7Q87.5 82.3 87.1 82.9Q86.7 83.5 86.2 84.1Q85.8 84.7 85.4 85.3Q85.1 86.0 84.9 86.6Q84.7 87.2 84.6 87.8Q84.5 88.4 84.5 89.0Q84.5 89.6 84.4 90.2Q84.4 90.8 84.4 91.4Q84.3 92.0 84.3 92.7Q84.3 93.3 84.4 93.9Q84.4 94.5 84.8 95.0Q85.1 95.5 85.7 95.9Q86.3 96.2 86.9 96.5Q87.5 96.8 88.1 97.1Q88.7 97.4 89.3 97.7Q89.9 98.0 90.6 98.3Q91.2 98.5 91.8 98.8Q92.4 99.1 93.0 99.2Q93.6 99.4 94.2 99.6Q94.8 99.8 95.4 100.0Q96.0 100.2 96.6 100.3Q97.3 100.5 97.9 100.7Q98.5 100.9 99.1 101.1Q99.7 101.2 100.3 101.4Q100.9 101.5 101.5 101.6Q102.1 101.8 102.7 101.8Q103.3 101.9 104.0 102.0Q104.6 102.1 105.2 102.2Q105.8 102.3 106.4 102.3Q107.0 102.3 107.6 102.3Q108.2 102.3 108.3 102.0Q108.5 101.8 108.0 101.4Q107.6 100.9 107.0 100.4Q106.4 99.9 105.8 99.3Q105.3 98.7 104.8 98.1Q104.4 97.5 104.0 96.9Q103.6 96.3 103.3 95.6Q102.9 95.0 102.6 94.4Q102.4 93.8 102.1 93.2Q101.9 92.6 101.7 92.0Q101.5 91.4 101.4 90.8Q101.3 90.2 101.2 89.6Q101.2 88.9 101.1 88.3Q101.1 87.7 101.0 87.1Q101.0 86.5 101.0 85.9Q101.0 85.3 101.0 84.7Q101.0 84.1 101.0 83.5Q101.0 82.9 101.0 82.2Q101.0 81.6 100.9 81.0Q100.9 80.4 100.9 79.8Q100.9 79.2 100.9 78.6Q100.9 78.0 100.9 77.4Q100.9 76.8 100.9 76.2Q100.9 75.5 100.9 74.9Q100.8 74.3 100.8 73.7Q100.8 73.1 100.8 72.5Q100.8 71.9 100.8 71.3Q100.8 70.7 100.8 70.1Q100.8 69.5 100.8 68.8Q100.8 68.2 100.8 67.6Q100.8 67.0 100.8 66.4Q100.8 65.8 100.8 65.2Q100.8 64.6 100.8 64.0Q100.8 63.4 100.8 62.8Q100.8 62.1 100.8 61.5Q100.8 60.9 100.8 60.3Q100.8 59.7 100.8 59.1Q100.8 58.5 100.8 57.9Q100.8 57.3 100.8 56.7Q100.8 56.0 100.8 55.4Q100.7 54.8 100.8 54.2Q100.8 53.6 100.9 53.0Q100.9 52.4 101.0 51.8Q101.0 51.2 101.0 50.6Q101.0 50.0 100.9 49.3Q100.8 48.7 100.7 48.1Q100.5 47.5 100.4 46.9Q100.2 46.3 100.1 45.7Q100.0 45.1 99.8 44.5Q99.6 43.9 99.5 43.3Q99.3 42.6 99.2 42.0Q99.0 41.4 98.9 40.8Q98.8 40.2 98.8 39.6Q98.7 39.0 98.6 38.4Q98.5 37.8 98.4 37.2Q98.3 36.6 98.1 35.9Q98.0 35.3 97.9 34.7Q97.7 34.1 97.6 33.5Q97.5 32.9 97.3 32.3Q97.2 31.7 97.0 31.1Q96.8 30.5 96.6 29.9Q96.4 29.2 96.2 28.6Q95.9 28.0 95.7 27.4Q95.5 26.8 95.2 26.2Q95.0 25.6 94.7 25.0Q94.4 24.4 94.1 23.8Q93.7 23.2 93.4 22.5Q93.0 21.9 92.6 21.3Q92.2 20.7 91.9 20.1Q91.5 19.5 91.1 18.9Q90.7 18.3 90.3 17.7Q89.9 17.1 89.4 16.4Q89.0 15.8 88.5 15.2Q88.0 14.6 87.4 14.0Q86.9 13.4 86.3 12.8Q85.7 12.2 85.1 11.6Q84.5 11.0 83.9 10.5Q83.3 10.0 82.7 9.7Q82.1 9.3 81.5 9.0Q80.9 8.7 80.3 8.6Q79.6 8.4 79.0 8.3Q78.4 8.2 77.8 8.2Q77.2 8.1 76.6 8.0Q76.0 8.0 75.4 8.0Q74.8 8.1 74.2 8.2Q73.6 8.3 72.9 8.5Q72.3 8.6 71.7 8.7Q71.1 8.8 70.5 8.6Q69.9 8.5 69.3 8.1Q68.7 7.8 68.1 7.6Q67.5 7.3 66.8 7.2Q66.2 7.1 65.6 7.0Q65.0 7.0 64.4 6.9Q63.8 6.8 63.3 6.9Q62.8 6.9 62.2 7.3Z`, dots: `
1070ffff139efffffgg134deeeeeffgii1ggggfffffg121eedddefeffhjjgfgfffeef
fgg118eeddeeceefhjjhfghgfeeeffghh116eedeeddcddegjmlffjfffffeefgh
h113ffedfdddddcdfgiliccccdedegffghii112feegccbccccceehilhbbbccdc
deiffhii109gfefdbbccccbbbelmmhdbbbbcbbbcfjghij109ggfgbcbcebbbbdf
fijijdbbbcbbbbbbhihijk106igggbcbcebbbbcdgijkghgbbcccccbbbfihik
k105iihjcdbcddbbbbeefhhhgfegbbdfedeedeejijkl103jihlbdcddcbbbdedf
iikileefceffefiijgdhkklm103jiimbddeebbbbedfiiljecfghfffcbbbdfl
nkillmm100jjjikdeddebbccfgklebbdcegkjifecdgfghjmnjlmnn100kjjjkdg
dddbbbehklebbbbfkmmkjjhgdccehjlmqknnno98kkjjkehedcbbchikfbbbd
hlnnmlkjjhecbbddfmnpplnop98kkkklfieecccfhkibbcfjmpl11dfhhjkmqo
oop96lkkllfjeedcbcimgbchjnk15ebbklopoopq96lllllgjefdccclodbdeh19
bbbkpnoqpq93mmlmllhjgfedeboqbbc23bbhnnmrpq94mlmkkkihffcfbpobbc25
bdmnlqpq91mmmnljjihffcfcoqbbc26bbjlnrpq92nmokikgjhfdhcnrbbd27bbh
kppoo90nmnkjlhmhgefelrbbc28cceknnno90nmolkjjjiggeglrbbd30ichnnno
88nnnlkhkhhhicghtdbc30kpcgpmon88onoojhlgkiiegjtcbc31ntcfrmn87oooo
ijkhkijfhjsdbc33teeqln87oonqilgkjjjhggtebb34tccoll85oonqjlfkiijh
fgskbb35tecmkl86onpkkhjiijkfgribbb35pdkjk85ooomjmhjhjkhhombbb36lb
ojj85ooopipflikkhjntbbb37ebkjj83oooqklijjijijktbbb37dcfij84ooopoi
mhlhlkiitbbb38bbmhi82ooopqknhljlmkjtcbbb38bbjhh83oooqmljjlklkkti
bbb38bbjgh82noopplniljlljqmbbb39bbjgh82mnmnqlnhkjmmlmtbbb39bbehhh
80mmmmpmlkjmmlkltbbb40bbigh82llkmqkpflilkmtbbbb40bbjgh80llllpkljk
hkjntdbbb40bbghgh80kklknnknhjjkmmpbbb41dbhhh80kkkkplmhihljlorbb42
rliii80kkjkoljkhhkhmocbb42nkfgii78kkkjloikhghiopbbb43ttejj79kkkji
pjjihfkjlmbb43ttqgll78kkjinmiihfjhlrbb44ttinml78kjlhinkhhfhinobb
b43stolmm77kjmfgnkiiffiilhbb44fdklll77kklhflmjggfghmnbb44gchijjj76
lklfgnjiifeiljebb44hifihi77lkngenniggfgglmbb44ijhfghi75llmjejpkj
iefinidbb43kkffghh76lllmeeonighdgigjbb44ncgiij76mlnfdlojhiegjmhe
bb43hegijjk76mlnkdhomjgiehjgjbb44bhhmkl75nmnmdfpmkhkehflhfbb43jmh
kmll75nnmphdkooiikeijjjdb43qtjimlm75omokdfqmjikgihkjebb43trgmlmn
75nmomgdmmnkilfjhjjbb43tthkomo74nnmnidgpojimhhimlfbb43tjhonoo74nn
lmkgdomnkjlgkhnjbb43lijlqoq74nmmmicjooijlhkkllebb43dliqopq74nnmn
keerlnkklgkjojdb43fgloqpq73nnmolgckooilmjklkoibc42ifllqoqq74nmnn
icesnokmnhllmmib43nilqpqr73nmmnjgbmnpinnjllkqngg42ollnsqrs73nmmn
ljbfrnojmnjlmlssf42rpmmsrrt73nmmniebnmpjnojllmptqm42tomotrst73on
mokibgrookomilmmttn42rrmosrst72oomomkbcoopkmnkllonttt41potjqtst
t72oonnnjhbippokpmjllorttt40mptiotttt72onmoilbdonplnnllmpottt41h
opjrtttt72onmnlmecjppokpmlmlqottt40fqrjntttt71ponnohkddqnpmomnl
norttt40hgkkkrtttt72ponoinebkqppkoonolqrttt39geelkqtttt71ppnpkmg
beqnrmpmopnmstttt39fdgmoqtttt71qpopnjkbbkprompnoplpsttt39rielmr
ttttt70qpoqhnfbfqormpmnpomrtttt38mlghnpqtttt71rporiljbempqnlonn
pmotttt38nmlemoqttttt69qqprljnccfropnpnprqmrtttr38nmjgoprtttt70r
rpqoingbcoppolopornptttom37lmngmnrttttt69rpppikmbbhrnpmoonqrmr
tttb36khmnjhnnttttt70qpoqlkneccppqnmqnorpotttlk35mljpnglmtstttt
68qqoqmkkjcbjsopnponqsnttttg35lmfnnjimottttt69qqoonkjldbdrppomr
nqrqptttlm34hlkinmhlntstttt68rpnpljkhdblqopmqnoqtottttp34bcohlm
ihnqtsttt69spnokkljdbhqqoooqlqrrqtttm34bblnimjgmptttttt67qqnplm
ljfcemqnomqmostqttttp33bbfrjjjgjprtsttt68ppnnmlkjidciqpnopplrt
srtttl33bbbnqihgioptttttt66ppnmmlllhgbfnrnnnpmpttrtttts32bbbgtm
hfgkqrttttt68pnmmllligcehroonqnkrtsstttt32bbbbnsiffjoqtttttt66p
onmmlkkgfdhoponpnmpttttttt32edbbetngehlosttttt67qpnmnllkgfedjq
ooqnmmsttttttt32ebbbmtgegloptttttt65qqonomlligfdhqooqommqttttt
tt32jhbbbtlfemlosttttt67qpnonkmjiefflqoqpnnmtttttttt32tbbbmtgen
lnptttttt65ppnnnmmkihdgiroppmnnrttttttt32nkbcdskfmolpststttt65p
pnmnmmljjeghoqoqnonnttttttt33tebbkqgmtkpqtrtttt65qonmlnmkkgggk
soppooprttttttt32pmbbholjtkoqttstttt65qpnnmmmkkhfhirrnqpopottt
tttt33tfbjjpktmmsqtsttttt63qponnmnlligihmsoqqpnptttttttt32nleom
lotrmstttsttttt63qqonnlnmkjiihjsrorppprttttttt33lhqpkottnrtsts
tttttt61rrpoolookkjiijosoppposttttttt35nqomstrtststttttttt62spo
ploplkjijilsqpqppprttttttt36ooqtttstsrtttttttt60sqoplponkljjik
qspqpposttttttt39ttttttqrtttttttt60rqpqmponjljjklmtqppopqstttt
ttt40ttsttqttttttttt58rrppmqopkmkilklsrppppprttttttt43ttttttttt
ttttt57ssqporpqlmlimlmptoqpporsttttttt45ttttqstttttt56trqqqoqml
mjmmmmtqqoqpprttttttt49trpttttttt55trqrropomnknommssopqpprsstt
ttt54ttttt54ssrrqoqqnomoopontpqpqoqsstttttt113ssrsporqnooopqnktr
porpprssttttt112ssrrporqppppqqnkptpoqqqqrttttttt112srqrppsprqqpq
qnjntppqrqpqssttttt111srqrpqsqssoqqrqmltrqqrqqqstttttt112srrqprs
psqnqqsrlittqrsrqqrstttttt110ssrrpssrsopqrtqljosrsssqrqsrttttt
111ssrrrsssqopsssnkl2ssttsqqrttttttt109ssrrrstsqprtpmkm5sttqrrst
ttttt110ssrrrstrqqtrllm7ttsrrsttttttt108tsrrrssrrsrlkm9ttrsstttt
ttt109tsrrssqssrojl11ttststttttt108tsrrrrosspon13tststtttttt108tsrrr
pqsrrq15tttttttttt107tsrrrqsqrr17ttsttttttt107tsrsrsonq18tttttttttt
106trrrrrqp20ttttttttt107tsrrqrq22tttsttttt104ssrrrr25tttstttt105ssrrrr
25tttstttt104ssrr28ttsstttt104sss30ttqtttt137trrttt139sqtttt137ssqttt97` },
    { color: '#fff', base: 0.25, outline: `M33.3 108.9Q32.7 109.2 32.1 109.5Q31.5 109.8 30.8 110.2Q30.2 110.5 29.6 110.9Q29.0 111.2 28.4 111.5Q27.8 111.9 27.2 112.2Q26.6 112.5 26.0 112.9Q25.4 113.2 24.8 113.6Q24.1 113.9 23.5 114.3Q22.9 114.7 22.5 115.2Q22.0 115.8 21.9 116.4Q21.9 117.0 22.1 117.6Q22.4 118.2 22.6 118.8Q22.8 119.4 23.1 120.0Q23.3 120.6 23.5 121.2Q23.8 121.8 24.0 122.5Q24.3 123.1 24.5 123.7Q24.7 124.3 25.0 124.8Q25.3 125.4 25.8 125.6Q26.3 125.8 26.9 125.8Q27.5 125.8 28.1 125.8Q28.7 125.8 29.3 125.8Q29.9 125.8 30.5 125.8Q31.1 125.8 31.7 125.8Q32.3 125.8 33.0 125.8Q33.6 125.8 34.2 125.8Q34.8 125.8 35.4 125.8Q36.0 125.8 36.6 125.8Q37.2 125.8 37.8 125.8Q38.4 125.8 39.0 125.8Q39.7 125.8 40.3 125.8Q40.9 125.8 41.4 125.8Q42.0 125.7 42.2 125.4Q42.4 125.0 42.2 124.4Q42.1 123.8 42.0 123.2Q41.8 122.6 41.6 122.0Q41.5 121.4 41.3 120.8Q41.1 120.2 40.9 119.6Q40.7 119.0 40.5 118.4Q40.3 117.7 40.2 117.1Q40.0 116.5 39.8 115.9Q39.6 115.3 39.4 114.7Q39.2 114.1 39.0 113.5Q38.8 112.9 38.5 112.3Q38.2 111.7 37.7 111.1Q37.2 110.5 36.6 110.0Q36.0 109.4 35.4 109.1Q34.8 108.7 34.3 108.7Q33.9 108.7 33.3 108.9ZM86.2 97.7Q85.6 98.1 85.1 98.7Q84.6 99.3 84.0 99.8Q83.4 100.3 82.8 100.6Q82.2 101.0 81.6 101.3Q81.0 101.6 80.4 102.0Q79.8 102.3 79.1 102.6Q78.5 102.9 77.9 103.0Q77.3 103.2 76.7 103.3Q76.1 103.4 75.5 103.5Q74.9 103.6 74.3 103.7Q73.7 103.8 73.1 103.9Q72.4 104.0 71.8 104.1Q71.2 104.2 70.6 104.2Q70.0 104.2 69.4 104.1Q68.8 104.0 68.2 104.0Q67.6 103.9 67.0 103.9Q66.4 103.8 65.7 103.7Q65.1 103.7 64.5 103.6Q63.9 103.6 63.3 103.5Q62.7 103.4 62.1 103.3Q61.5 103.1 60.9 102.9Q60.3 102.8 59.6 102.6Q59.0 102.4 58.4 102.2Q57.8 102.0 57.2 101.8Q56.6 101.6 56.0 101.5Q55.4 101.3 54.8 101.1Q54.2 100.8 53.6 100.4Q52.9 100.0 52.3 99.4Q51.7 98.8 51.2 98.5Q50.6 98.3 50.4 98.6Q50.1 98.9 50.1 99.5Q50.0 100.1 50.0 100.7Q49.9 101.4 49.9 102.0Q49.8 102.6 49.8 103.2Q49.7 103.8 49.7 104.4Q49.6 105.0 49.5 105.6Q49.5 106.2 49.4 106.8Q49.4 107.4 49.3 108.1Q49.2 108.7 49.2 109.3Q49.1 109.9 49.1 110.5Q49.0 111.1 48.9 111.7Q48.9 112.3 48.8 112.9Q48.7 113.5 48.7 114.1Q48.6 114.8 48.5 115.4Q48.3 116.0 48.2 116.6Q48.1 117.2 48.0 117.8Q47.9 118.4 47.8 119.0Q47.7 119.6 47.6 120.2Q47.5 120.8 47.4 121.5Q47.3 122.1 47.2 122.7Q47.1 123.3 47.0 123.9Q46.8 124.5 46.9 125.0Q46.9 125.5 47.3 125.7Q47.7 125.8 48.4 125.8Q49.0 125.8 49.6 125.8Q50.2 125.8 50.8 125.8Q51.4 125.8 52.0 125.8Q52.6 125.8 53.2 125.8Q53.8 125.8 54.4 125.8Q55.1 125.8 55.7 125.8Q56.3 125.8 56.9 125.8Q57.5 125.8 58.1 125.8Q58.7 125.8 59.3 125.8Q59.9 125.8 60.5 125.8Q61.1 125.8 61.8 125.8Q62.4 125.8 63.0 125.8Q63.6 125.8 64.2 125.8Q64.8 125.8 65.4 125.8Q66.0 125.8 66.6 125.8Q67.2 125.8 67.8 125.8Q68.5 125.8 69.1 125.8Q69.7 125.8 70.3 125.8Q70.9 125.8 71.5 125.8Q72.1 125.8 72.7 125.8Q73.3 125.8 73.9 125.8Q74.5 125.8 75.2 125.8Q75.8 125.8 76.4 125.8Q77.0 125.8 77.6 125.8Q78.2 125.8 78.8 125.8Q79.4 125.8 80.0 125.8Q80.6 125.8 81.2 125.8Q81.9 125.8 82.5 125.8Q83.1 125.8 83.7 125.8Q84.3 125.8 84.9 125.8Q85.5 125.8 86.1 125.8Q86.7 125.8 87.3 125.8Q88.0 125.8 88.6 125.8Q89.2 125.8 89.8 125.8Q90.4 125.8 91.0 125.8Q91.6 125.8 92.2 125.8Q92.8 125.8 93.4 125.8Q94.0 125.8 94.7 125.8Q95.3 125.8 95.9 125.8Q96.5 125.8 97.1 125.8Q97.7 125.8 98.3 125.8Q98.9 125.8 99.5 125.8Q100.1 125.8 100.7 125.8Q101.4 125.8 102.0 125.8Q102.6 125.8 103.2 125.8Q103.8 125.8 104.4 125.8Q105.0 125.8 105.6 125.8Q106.2 125.8 106.8 125.8Q107.4 125.8 108.1 125.8Q108.7 125.8 109.3 125.8Q109.9 125.8 110.5 125.8Q111.1 125.8 111.7 125.8Q112.3 125.8 112.9 125.8Q113.5 125.8 114.1 125.8Q114.8 125.8 115.4 125.8Q116.0 125.8 116.4 125.7Q116.9 125.5 117.0 125.0Q117.0 124.5 117.0 123.9Q117.0 123.3 116.9 122.7Q116.9 122.1 116.9 121.5Q116.9 120.8 116.8 120.2Q116.8 119.6 116.8 119.0Q116.8 118.4 116.7 117.8Q116.7 117.2 116.7 116.6Q116.6 116.0 116.6 115.4Q116.6 114.8 116.5 114.1Q116.5 113.5 116.5 112.9Q116.5 112.3 116.6 111.7Q116.6 111.1 116.6 110.5Q116.6 109.9 116.6 109.3Q116.6 108.7 116.6 108.1Q116.7 107.4 116.7 106.8Q116.7 106.2 116.7 105.6Q116.7 105.0 116.4 104.6Q116.1 104.2 115.6 104.1Q115.0 103.9 114.4 103.8Q113.8 103.6 113.2 103.5Q112.5 103.3 111.9 103.1Q111.3 102.9 110.7 102.7Q110.1 102.5 109.5 102.4Q108.9 102.4 108.3 102.5Q107.7 102.5 107.1 102.5Q106.4 102.5 105.8 102.4Q105.2 102.3 104.6 102.2Q104.0 102.1 103.4 102.0Q102.8 102.0 102.2 101.9Q101.6 101.8 101.0 101.7Q100.4 101.5 99.7 101.4Q99.1 101.2 98.5 101.0Q97.9 100.8 97.3 100.7Q96.7 100.5 96.1 100.3Q95.5 100.1 94.9 99.9Q94.3 99.8 93.7 99.6Q93.0 99.4 92.4 99.2Q91.8 99.0 91.2 98.7Q90.6 98.4 90.0 98.1Q89.4 97.8 88.8 97.5Q88.2 97.3 87.6 97.2Q87.0 97.1 86.8 97.1Q86.7 97.2 86.2 97.7Z`, dots: `
16070l143mkil103mll32pnnlkoo103nkk31rpoqmonopp99mlkl29ttrnrtolppppnmm96mlkk
lno25tttspptrppqqpolnmoo93ollklooml21tttttpqrstsqrqplinormilmno
88onllkkmllkkmn15tttttttqqssttrrttroopqqomlmnpqsttsr81rkllllnjk
kjoonnpqqqq3tttttttttttsptsrttqttttspqrssrrqqqrsssrrsst78pokl
kllkkjjlnlknqqpqqstttttttttttttpstqttptttttsqsttttqqrsttsrrr
sttt76rkklllmjkkllmlnnqrqqtrstttttttttttsrtrstpttttttpststtrq
qrttsqqrssttt76pqjlkklllkkknlmlpposprtssttttttttttqttqttstttt
tqrtttssrqsrssrqrqtttt75qsmklkkklklllmlnmqrrqsrststttttttttsr
trstottttttqststssrsrsrsrrssstst76oskllkklllljomlkpppspsttttt
ttttttttpstqtrttttttqstttssssspsrrrsststs59klnm12prnlljljlkklm
mlokprrpsqststtttttttttrrrttstttttsrstststsrrrqssstsstst58kjk
nmm12otjkkkkmlllllpjoppqsrqtqtttttttttttrsrstqtttttsrsttttssr
sqrrsttttstt56kikkonmm11proikjlkllllnmoloqrrrtqtstttttttttttrt
tssrtttstrsttttsssssqqstttsttst55kilmmonnnnn9potmijkjmlllmkpk
qqqqrtqtsttttttttttttrtttssttssrrsttssssssrssstttttst53mimppp
qooonnn9oqqljikllllkllmlnrssrrqtrtttttttttttsttttrsssqrrrsss
tsstssssrttttttst52pmrsopqrpoppono8posmljijllllmjoknpqqrtqtrt
ttttttttttttttttttssssqrsrtssttttststtsttst50rqstspprpqopppno
9poqlkkikkklmmlnlmqrrrsqtrsttttttttttttttttttrstrtststttttrt
tqttsttsst49srtttrrqorqpoqqoon8pnrnlkkjjllmnkqlppqqrtqtrttttt
tttttttttttsttssttrstrtttttttttsttsttrt48trrsssrrqprqoqqqnon7
ppnrmlmkjjlmlolpoorssrsqssstttttttrttttttttttrtsssttttttttrt
tqttsttsst48sssssrssqsqrpprqponn7ooqponkmikmomlrmqqqrttrtsttt
tttttstttttttrttrsstrtttttttttttssttstsrt48sssssssrrsrrosqqon
m7ppnrooopklklnnmosmsssrtrstrttttttrsttttttrtttrsssttttttttt
rttpttrtsrst49tstrssrrsrsorqqponp6ppporopoommmnkqpppprstqtttt
tttttsrttttstttrttrsststtttttttsttssttsstrt49tstsssrsrsqqrrqo
ooq6qooqpppqoooomknqsnsrssssttqtttsrststtttttstttrsstttttttt
tttsssttsrsrst49ttssssrsrrrosqqoonrr5qqoornqqskprsklnqqosstqt
ttsttttqstttttrtttrttrststtttttttttststtssrsrtt48tsssssrrrsos
qqopops5qrpnpslrqrlqqsmolqossssrsttstttptttrttttsrtttttrsttt
ttttttttrrttstqsrst50sssssrrqtprspqppnrr5pspnrsnqqqoqqqqpoont
ttqttstttrqttttttttrtrttstrtrttttstttttstrtssrssrtt49srrssrrt
sptrqprorrr4qqsoqrprqqnrrsorsrpnpstssttrtqststrttttssrtttttr
sttttttsttttqrttsspsrtt51rrrrsqstotrqppqprrq3pprsnssnsrrnrrrr
ostqsqprttstsprttststtttptqttstqtsttttstttttstrttssrtstt50rqr
rsrtprtrppqorrq4qotppsrrqrrqrqqsqrtsttqrqtqrrtttqtrttttstrtt
tttssttttttsttttqsttstpsstt27` },
  ];
  const canvas = document.getElementById('face');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  for (const layer of LAYERS) {
    const list = [];
    let i = 0;
    for (const [part] of layer.dots.matchAll(/\d+|[a-t]/g)) {
      if (part < 'a') { i += +part; continue; }
      const row = Math.floor(i / COLS);
      list.push({ x: i % COLS + (row % 2 ? 1 : .5), y: (row + .5) * STEP, r: Math.sqrt((part.charCodeAt(0) - 96) / 20) * .5 });
      i++;
    }
    layer.dots = list;
    layer.outline = new Path2D(layer.outline);
  }

  let scale = 0, start = 0, frame = 0, force = 0, pull = 0;
  const at = { x: 0, y: 0 };

  function draw(now) {
    frame = 0;
    if (!start) start = now;
    // Dots grow in from the bottom row up, once.
    const t = calm.matches ? 9 : (now - start) / 700;
    force += (pull - force) * .16;
    if (Math.abs(pull - force) < .01) force = pull;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, COLS + 1, ROWS);
    for (const layer of LAYERS) {
      ctx.save();
      ctx.clip(layer.outline);
      ctx.fillStyle = layer.color;
      if (layer.base) {
        ctx.globalAlpha = layer.base * Math.min(1, Math.max(0, t));
        ctx.fill(layer.outline);
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      for (const d of layer.dots) {
        const grown = Math.min(1, Math.max(0, t * 1.6 - (1 - d.y / (ROWS * STEP)) * .6));
        let x = d.x, y = d.y, r = d.r * grown;
        if (force) {
          const dx = x - at.x, dy = y - at.y, near = force * Math.exp(-(dx * dx + dy * dy) / 130);
          x += dx * near * .35; y += dy * near * .35; r *= 1 - near * .3;
        }
        if (r < .03) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 7);
      }
      ctx.fill();
      ctx.restore();
    }
    if (t < 1 || force !== pull) ask();
  }
  function ask() { if (!frame && scale) frame = requestAnimationFrame(draw); }
  function size() {
    const w = canvas.clientWidth;
    if (!w) return;
    canvas.width = Math.round(w * Math.min(3, Math.max(2, devicePixelRatio || 1)));
    canvas.height = Math.round(canvas.width * ROWS * STEP / (COLS + .5));
    scale = canvas.width / (COLS + .5);
    ask();
  }
  new ResizeObserver(size).observe(canvas);

  // A mouse parts the dots. Touch is left alone, so scrolling stays normal.
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || calm.matches) return;
    const box = canvas.getBoundingClientRect(), k = (COLS + .5) / box.width;
    at.x = (e.clientX - box.left) * k; at.y = (e.clientY - box.top) * k;
    pull = 1; ask();
    if (force === pull) force = .999;
  });
  canvas.addEventListener('pointerleave', () => { pull = 0; ask(); });
})();
