/* ASCII-art backdrop. The user's halftone image, reduced offline to a 110×195 density map
   (base-36, 0 = empty … z = densest; image 736×1308), redrawn here as tiny lavender glyphs so it stays
   crisp at any screen size. */
(() => {
  const COLS = 110, ROWS = 195, IW = 736, IH = 1308;
  const MAP = [
    "ppjjeeeegggjjlljllljjgggggga88ejlppppppprrrrrlggeaaaegggeggjllljgeeeaaaagjlljggjllljgaaea8422224aglllggggee862",
    "pnjhecccceeehjjjjlljjheeecca88cjnnnnnnppprrtpnjheeeehhhhhhjllljheehhheeehjljhehjllljheehea644446ahprpjheeca884",
    "nnjhgeeecccceggghjlljgecaaa888ejlppnnnpppttvtnjjhhhhjjjjjjjlljheeehjjjhhhjjhecegjlnljjjjhe866668elvzvnhecaa886",
    "lpjjhhhgecccceeghjlllhecaaa88aglnppnnprrrrttpljjllllnnlllllljheccgjlnnlljjhgcaaehlnnllnnlga88aachrzzzrjea88688",
    "pplllljhgecaacceghjjjhea8aa88chlnnnnnprtrrrpljjlllnnnnnnnnljgeaacgjlnnnljhgc868agjlnllnnlga8acehlrzzztjc868888",
    "lplnnnllhecaaacghjjhgeca8aaaacgjllnnprvvvrpnljjllnnnpnnnnnlhca8aegjnnnnljhgc646agjllllllje88aeghlpxzxpga868888",
    "jnnpnnljhecaaacghjhgcca88aaaccggjjlnrtxxvrpnnllnnnnnnpnnpnlhc66aehlnnpnljhgeaaacgjlljjjjga648cghjlprphc8648886",
    "jnnppnljgeccaceghjhgcca88acccceghjlprvxxtrpnnnnnnnnnnpppppnhc66aghlnnnnljhhgeceghjjjjhhhe84248eghjlnjea6468666",
    "jnnppnlhgecccceghhhgeca88cceeeeehjnprvxxtppppnnnnnpppprrrpnha68chjlnnnnljjhhhhhhhhhhhhhgc84226ceegjlhc8668a866",
    "lpnppnljgeeccccehhhgecaaaeghhhhhjlnprtttrpppppnnppppprtvvrnga8agjlnnnnlljjlljjjhgeghjjhgca6424aeehllhc888aa866",
    "ppnppnljhgeecccegggecccaaehjljjjlnppprrrppppppnpprrrrrvxxtnga8cghjlllljjjlllljheccgjjjjgec8446aeghllhc888aa866",
    "ppnppnnljhhggggggecccccccgjlnnnnnppnnnppppnppppprtttrtvxxrlga8aceeggghhjjlnnlhgcaehllljgeca668cehjllhc86688666",
    "lpnppnnnlllljjjjhecaacccehlnnnnnppnnllnpppppppppttttrrttrnhc8466888aacghjllnlheccgjllljgeca68aeegjljga64466442",
    "lnlnppppnppnnnnljeaaaaaaehlpnnnpppnjjjlnppppppprrttrpnlljhe86444444448ehjjlljgeceghjlllhgca68accehjge842446442",
    "lnlnnnppppppnppnjga8888achlnnnnnpplhggjlnnnpppprrtrnlheegec86446644248ehjjjjhecccegjlnnlhea88888acee8422246442",
    "lnjnnnpnnppppppnlhca8888aehllllnnplheegjlnnpppprrrplga88ccc86668886448ehjjjhgca8aagjlnpnjeccca6468a86222466422",
    "pnlnnnnnnnnnppppnjgccaa8acghjjlnnpnjgcehlnnpppprttrle8468cca8888a88646agjjjhgca88agjnprplhhhgc6468a86246688422",
    "ppnppnnjhjjlnnpppnjgeeccaceghhjlnpnjgccejnnpppptvvtnga646acca8888a86448ejlljhecccchlnrtrplljhc868cec8668aaa642",
    "prpppljgceegjlnppnlhhhhggeghhhhlnpnje88aglnpppptxxxtnga88accaaccccca646agjlljhhhhhjlnprrpnnlha88cghhea8accc642",
    "prppnlhc888aehlppnljjjjjjjjjjjjjnnnhc646agjnnpprxzzztnheacceeeggghhec646agjlnlllllllnpprpnnjea8agjljgcaaccc620",
    "prnpnlje8666agjnpnjjjlllllnnnlllnnnha4226agjlnnrxzzzztnheegghjjllllhc8448chlnnnnnnlllnppnnjhc88chnpnjeca888400",
    "prnppnjga666aejnpnljllnnnnpppnnnnpnhc64246aehjlrxzzzztnjghhllnnnppnjc8448chlnnnnllllnnpnnjhea88ejprplgc8664200",
    "prnppnlhec88aejnpnlllnnnnnpppnnnppnjc6442446aehntxzxvpjgghjlnpppppnhc6668chlllljjhjnprrnjeca668elrtrlgc8644000",
    "ppnrppnlhgeccglppnllnnnnnnpppnnnnpnje844222246chnrtrpjeccghlnpppppnhc6468cehjhhgegjnrtrnga64446cltvrjea6642000",
    "ppnrppnnnljhghlppnnnnnnnnnnnnlllnnnjgc642000026ejlnljgcacehjnnpppnlhc6446aeegeeaacjprttng842246cltvrhc64422000",
    "lpnpppppppnljlnpppnnnnnnnnlljhhjlnnljgc84200226aghhgea88aeghlnnppnlha6468aeeeca68cjprrrng842468elrtpha64422000",
    "jnlppppppppnnnppppnnnnnlljjgecceglnnnlhea666888acceca668aceghlnnpnjga646acgggea68cjnpppng8468ccglprnhc86420000",
    "ejjnpppppppnnnppnnlnnnljjhea6446chlnnnlhgeeeggeaacc86446acccehjnnnjga668ceghjgc8aelnnnnlg848cghhlnpnjea8420000",
    "8cgjnppppppnnnnnljjjnnljhgc620028glnpnnnljjjllhecca84248aaaaachlnnlgc86acegjljheghlnljjje848ehhhjlnnjga6420000",
    "48chnnnnnnnnnnnlhgghlnnljhc600006ejnppnpnnnnnnlhgec6226acca88aejnnnjgcaceeghllljjjnljggec648eggghjnnlga6422000",
    "48chlnnnnnnnnnljgeehlnnllje600028ejnppnpnnnnnnnljgc844aehgea8aehlnnnjgeeggghllllllljgaaa8424acacgjnnjea6422000",
    "4aejlllnnnnnnnlheegjlnnnnlha4026ahlnpnnnnnnnnnnljhe868ehljheccgjlnnnnljhhgghlllllllhe8444202466agjnlhca8844220",
    "8cgjljjlnnnnnnljgghlnnnnnlhc646aglnnnnnnnnnnnpnnljgccehlnnljhhhjlnnnnnljhhhjlnlllllgc6222222246agllheaaaa86222",
    "8cgjhggjnnnnnllljjjlnnllljhc648ejnnnnlnnnnnnnpnnljhhghlnnnnlllllllnnnnlljhjlnnnnnnlgc4000222448chljga8aeea8222",
    "8cghgcchlnnnllllllllljhhhhga64ahlnnnlllnnnnnnnnnlllllllnnnnnnllllllnnnnljllnnnnnnnnhc4000222448ejlje88cggc8222",
    "8eghc88elnnljjlnnnnnlhgeege866cjnnnnlllllllnnnnllnnnnnnnnnnnnllllllnnnnnlnnpnnnnnnlgc4000222248ejjjc88cggc6202",
    "ahggc66ahnnnllnprrpnjheeegga8aglnppnnlljhhjnnnnnnnnppnnnnppnnnlnnnnnnnnnnppppnnnnnjea2002422048ehjhc66aee84000",
    "ejhga446ejlnnnnrrrplhgeghjjgegjnppnnljhgeeglnnnnnnpppnnnpppnnnnnnnnnnpppnppppnnljjea62004422248cghga446aa62000",
    "jnjhc424chlnnpprtrpjgegjllljhjlnppljhhgcaaejnnnnnnpppnnnppppnnpppnnpppppnppppnnjgc8642246422248cegc82246864000",
    "lplje644ahlnpprtrrnheehlnnnljjjnpnjgeeca68cjlnnnnnppnnnnpppppppppppppppnnnpppnlha64446686422248acca62024888420",
    "ppllhcaaejlprtvvtrlhghjnnnnlhhjlnlhcaaa88acjlnnnnnnnljlnppppppppppppppppnppppnje6448acca64222468aa864226acc840",
    "lplnlhgghlnptvxvtrnljlnpppnlhhhjljgaaaaaacehlnnnnnnlhhjnpppppppppprrrrppppppnlhc88acghgc6424688888886446aegc62",
    "lnlpnllllnpptvxxtrnnnnppnpnjhggghhca8accceehllnnnnnjgghlnpppppppprrttrpppnnnlhecaceghhgc8448acca688a8668aegc62",
    "lnlppnnnnpprtvxvrpnnnpppnnnjgeceeea88aceeeghjjllnnnjhghlnppnnnppprrtrppnnnljgcaacehhheca868cghgc8acca8888ac842",
    "lnlpppppppprtxxvrpppppppnnnjgccccca8aaceggjjljjlnnnljjjlnnnnnnpppprtrppnnnlgc88acehgea888acgjjhecegec866668422",
    "jnlpppppprrrvxxtrpppppppnnnjgccccccaceghhjllllllnnppnllnnnnnnppppppppppnnnlgcaaccccc86468aghlljgghjhe844202000",
    "gjjnppppprrtvxvtrpppppppnnljgceeeeeeghjllnnnnnnnnpppppnnppppnnpppnppppppppnjgeegca8644468aehjjheghlje842200000",
    "aegjnpppprrtxxvrppppppppnnlheeghggggjlnpppnnnnnnppprrrppppppnnnppnnppprrrrpnljjhc84444668acghhecehlje842220000",
    "8aejnnnppprtvxvrppppppppnnjgeehjjhhjlnprrppppppppprrrrppppppnnnppnnpprrtttrpnnlje844688868cegeecchjhe844442000",
    "48agllnnnpptvvtrpppppppnnnjgegjljjlnprttrrprrrpprrrrrrppppppnppppnppprttvvtppnnlga68aaa868ceecaaeghec864442000",
    "46aehhjlnpprtttrpppppppnnnlhggjjjlnprtttttrttttrttttrpppppppnppppnppprttvttppnnlgc88aa886acecaacegec8664420000",
    "468ceeghlnprtttrpppppppnnnljgghjjlnprtttttvvvvvtttttrpnnpnnnnppppnppprrtttrppnnlgc8888666aeecaaceeca8644200000",
    "24468acglnprtttrrppppppnnnljeeehjlnpttttvvxzzzxxxvvtplllnlllnnnppnpppprrrrppnnnjea6444448ceecaaceccaa642200000",
    "2202468elpprtttrrpppppppnnlhcaaghlnprtttvxxzzzxxxxvrnjjjjhghlnnppppppppppppppnnjea642246acecaaaccceec840000000",
    "2202268elpprrttrpppppppnnnje868ehlnprrtvvxxxxxvxxxxrnjhhgecehlnnpnnppppppppppnnjga644468ccaaaacccceec820000000",
    "220248aglnprrrrrpppppppnnlhc646cgjnprrtvvvvvvxvvxxxtnljhgccehjlnnnnppppppppppnnlhe86468ccc888ccccccea620000000",
    "44246acgjlprrrrrpppppppnnlga446aejnprrrtvvvvvxvvxxvtpnlhecacegjlnnnppppppppppnnnlhc668aeec888ccaa8aa8420000000",
    "aa668acegjnpprrppppppppnnjg8646aehlprrrrvvvvvvvttttrppljgcaaceghhjlnpppnnnppppppnje86aeggcaaaaa866666420000000",
    "gecccceeghjnpppppppppppnnje8668achlppprrtvvvvvtrrrrrrpnjgecaceegghjlnpnllnnpppnpnlg88cghhecca86644466620000000",
    "jjhhhhhgghhjlnpppppppppnnjga88aacgjnnpprttttrrrpprrrrpnljhgeeggggegjlnljhlnppnnnnlhcaehjhgeec84444666420000000",
    "jljlllljjhhhjlnpppppppppnlhgeccacghjlnprrrrrppppprtvtrpnnlljjjllhgehjljggjnppnnnnnjeeghjhgggc866688a8620000000",
    "ehhjlllljhgggjlnppppppppnnlljgecegghlnpppppppppprtvxvrpnnnllllnnlhghjljggjnppnppnnlhhhhhgeeecaaaaacca864224200",
    "acehjjjhhgeeehjlnnppnpppnnnlljgeggghlnpppppppppprtvvtpnlnnlllnnnnjjjlljhhjnppnpppnnjjhhgeccaaacccccccca8444200",
    "8ccgggeeeccccgghlnnnnnnnllllljhhhhhjlnpppnnppppnprttpljjlllllnnpnnllnnjhjlnppnnnnnnljhgea8668ceggeeceegc868420",
    "8cegggea888aceegjlllljllljjjjjhghjjlnnpppnnpppnnpprrpljjlllllnppnnnppnljjlnpnnnnnnljhggea6448ehjjjgeehhgecc886",
    "acehggea868acceghjjjhhhjjjhggeccchjlnpppppnpppnnnpppplljlnnnnnpppnnppnljjjlnnllnnnlhggec8646agjlllhgggjhgeggec",
    "accggeca888aceeegggeeeehhhea86446ahlnpppppnpppnnnppppnnlnnnnnppppnnppnljhhjnnljjjjheccca8468cgjjlljgeghjjhlljh",
    "aacecca88aaceggeecaa8aaeggc6200028gjnpppppnpppnnnppppnnnnnnnnnnnnnnnppnjhhjllljhgeca88886468cghhhjhgccghjjnnll",
    "eaacccaaaaccgggec864668aeea4000028glnpppppnpppnnnppnnljlnnlljjlnnnnnnnnljhjllljeaa8866664248cggeegheaacghjnnll",
    "a88ccecccaacceea84224468cec620002ahlnppppnnnnnnnnpnljgggjjjjhghlnnllnnpnljjlnljc866666664446cgggeegc866acglnll",
    "466aceeca888888642224466aeec620028glnnnnlljlllnnnnlhea8aehhhgegjlljjlnppnllnnlhc6468aaa86446agggeeca62246aghll",
    "2228ceeca8644444222466668cggc62006cjlnljheeeghjlnljga648cghhgghjjhhgjnnnnlllljga868ceeec8644aeggca86220226cehh",
    "0028eeecc8864464424688866aghga4004agjjhec8868agjllhe8668cghjhhhjhgegjlnnllljjhgcaceghhhea6446accaa642000028cgh",
    "0006ehhggecaaaaa8688886448cggc82028cggea622046aehjhgc8acghjjjjjhgecgjlnnljhhggggghjjlljga6424688a86422000068eg",
    "0006ehjjhhgggggeca86866446aceea42248cca620002268cghgeccehjllljhhgecgjnnnljhgegghjlllllhga62224468a862220004688",
    "0004cghhhhgggghgc8644444448aaa8420248886200022468ceggeegjllljhhhggehlnnnljjgegghjjjjjjhea64442248ca84222224446",
    "4426accccccccccca642222246888662000224442224444448ceeeehlnnljhhhhggjlnpnnllhgggggeeeeggea8666446aeca6444222222",
    "ea8888666664466664222222488864200000002224466644468aacehlnnljhghhggjlnpnnnnlhgcca888aceeca88888aceca8644444000",
    "jheca64442000002442202224688420000000000244886468aaa8aehllllhgegggghjlnnnnnnjgc864446aeeea88aaacecca8866644222",
    "lnhhc864200000000222022226864000000000002448888aeeecacehjjjjgeceegghjllnnnpnjgc6222246ceca88aceggcaacc88866446",
    "ppllha86200000000022222224664200000000024468aachjjjhgegghhhhecccegghhhjllnnnjec4200224acca8acehjheccggecaa8668",
    "ppnnlhea62000000000022222444420000000248aaaaegjlnnnlljhggggeeccceeghhgghjlllhec62000028aa888chjljgegjjhhgec888",
    "ppnpnjhe822222200000000022242000000026cegeeegjlnnnnnnljgecaaccccacghhgeeeghhgec642222268a888chlllhgjlnnljhga88",
    "ppnpnlje84466664200000000022200000026cgjjhhhllnnnnnnnljgc8668aaaacgjjheaaaccaaa86666448acc88chjlljjnprpnljhca8",
    "lnjljhgc8448aaa640000000002422024444agjjjhhlnnnnnnnlljhe842268aaaehlljea86668aaa88aa88cegea8aehjjlnpttrpljheec",
    "gheeca864446acea62222220004642468868chjhgghlnppnllhggeca4200468aehllljea86668aca888acehjjhc88acghjnrvvrnlhhggg",
    "8868642200048cgea64466420268846aeeccehhhecglnpnljgea88862000248cghlljhca88666aca868acejllhc6688achnrvtplhggggg",
    "2402000000006chhea888a84248a866cghhhhjhgacelnnlhca8646662000026aeghhhea8888668aa8668cglnnha64468agjprpnhecccec",
    "0000002442206aghhgcccca646aca66aghjjlljheghlnnje86444666642000268ceeecaaaaa846886668chnnlhc8668acgjlnlheaaaaac",
    "00000248a84248ehjjhgggc868eea426aeghjlljjjlnnlgc86688aaa86422222468accccccc844666448chnpnhecaaccghjhhgca888888",
    "0002246aea84268ehjjjjhe88aeca40268cehjllnnnnlhecaccegeeeca6444222468aacccaa622244468chppplhhgggghjhgc866668888",
    "0002446aea84446aehllljga88aa82002468chjlnnljgecceghjjjjhgc888642246688aaa8642202448aehnpppnlljhhhjgc644688a866",
    "00022448a864446achjlllga868662000246aehjlllhea8aehjnnllljeaaa864246666688664222246acehlppppppnjhhgc84448aaa866",
    "000002246664668acghhjhga644642000268aeghjllhc868eglnpnnnlhecca84446886666644444466acehjlppprrplhgc84246acca888",
    "0000002468668aceeeceeec6444442002468ceeeghjhea68cglppppppjgecc844468886664446664468acegjnppprplhga62048cceca88",
    "00000026acaaceghgea86864444442002248accaaeghge88ehlppprrrlhecc864468a88666466666468888aejnppppnjga40048cccca88",
    "0000026aeggghjlljea64444444442222246888868chheccghlnpprrrnhgec86668aaa88866688886666646ahlnpppplga40248aaaa866",
    "244466aehjjjlpppnhc84444644444442246666666aghhgghjlllnppplhgecaaaaaaa8aaaa888aaa88864246ejnprrpje6224688666446",
    "8aaccccehjlnprttplga644466666886446666688acgjjjhhhhhjjlnnjhgggeccaaa888acca88acecca86446chnnpplha4248886446442",
    "ghggggeegjlnrtvvrnhc84466668aaaa888888aceeghllljhggghhjjhggghhhecaa8868accca8aegeeca8448ehlnnlhc62268aa8666446",
    "jlhjhgecgjlnrvxvtpjga86668aacccccccccacegggjnnnjgeghhggeeeghjljgca88888acecaaceeccaa866aejljhgc620068aaaaaa666",
    "gjghecaaejlnrtvvtplheaaaaceeeccceeggeeeeeegjnnnjgghjjhgeeeghjllheaaaaaaacccaaccca888868agjjhea820002488acca642",
    "acac8666chlnprtrrplhgeeeeghhgeeegghhgggeeegjnnljgggjjhhgeeeghjjheaaaaaaaaaaaacca6466688aehhgea640000246acca422",
    "46644424chjnpprppnlljhhhhjlljhgghjjjjjhhgggjlnnjggghhhhhgcceghhheaaaaaaaa88aacca64688accghhgeca642000248aa8420",
    "22000226agjlnnnnnnlnlllllnnnljjjllllllljhhhjlnnnjhggeghhgcaaacggca88aaaaa88aacca6668cegghhhggggea62000268a8422",
    "00000248aegjjjjjjllnnnnnnnnnnnlnnpppppnljhhjlprpnlhgcceggea88acec8688aaaa8aaacca668acehjjhhhghjjgc8200048aa666",
    "00000468acehhhgghjlnnnnnnnnnnnnnpppppppnljjjnprrpnjga8aceca888aca6668aa888aaaaaa668acejlljhhhjlljga400068aa888",
    "00000268aceggeccehjnnnnpppnnnnnprrrppppnljjlnprrrpnhc668acaa88aa8666888888aaaaa8888acgjlljjjlnnnlje60028aaaaac",
    "00000024aeghgecccgjnnnnppppnnnpprrrrrrpnnnnnpprrrpnje868aaaaaaaa886688668accccaa8aceghlnljjlnprpnjc6006acccaa8",
    "000000028ehjhgecegjlnnnpppnnnpprrrrrrrrppnppprrrrrplhcaaaccccaaaaa6666448acccccaacghjlnnljjlprtrnhc4006ceecca8",
    "000000028ehjjhgeghjllllnnnnnnpprrrrrrtrrrrrrrrttttrnjgeeggeeecceeea6442248cccaaacghllnnnljjlpvvtnha2026ceeeca8",
    "000000026cgjljjjjhhhhhhjlllllnpprpprrttrrrrrrttvvtrpnljjljhgeegghga6200048acaaacehjlnnnlhggjpvxvrja20048acecec",
    "000000024agjllllljjhgggghjjjllnppppprrrrrrrrrttvvtrrppnnnljgggghhga4002248ceecceghlnnnnlhccgntzzvne4224668cca8",
    "0000000048chlnnnnlljhggghjjlllnprrrrrrrrrrrrrtvvvvrrpppppljgggggge8422446aghhggghjnnnnnlhcacjrxzxpg8444468aa88",
    "0000000048aglnpppnnnljgggjllllnprrtrrpppprrrttvvvvrrprrpplheeeeeca6224448chllljjllnnnpnlhc8agntxvrha8aa8666642",
    "2200000268chlnppppprpljhhjlnlllprtvtrrppprrtvvvvvtrrppppnjgcaaaa662222448elnpppppnpnnppnhc88ejpttpjeeghca66220",
    "420000026cejnprrrrttrplhhjlnljlnrvvvtrrrrrtvxxxvttrpppppnjgcca88642024448gnprrrrpppppppnjgcaejnrrpjgghjgc66222",
    "242200248ehlprtttvxvvrnljjlnljlnrtvvttttrtvxzxvtrrrrrrrrnjhgec8864224688chpttvvvttrppppnljgghlnppnjhhjjgc86442",
    "224644448ehlprtvvzzzxvpnlllnlllnprttvvxvtvxzzxvttrrrttttrnljgea842248ceghnrvxzzzzxtrppppnnllnppppnjhgggc864442",
    "246aca888eglprtvxzzzxvrnllnnnnnprttvxxxvtvxzzxvvvttttvxxvtplhe864248ehlnprvxzzzzzzvrrrrrprrrtttrpnjecca6422222",
    "248egeccaegjprtvvxvvvtpnllnnnpprtvvxzzxvttvxxxxvvvtttvxzzvpjga86446chnprtvxzzzzzzzvtrrrrrrttvvvrnlhc8664202222",
    "26aghhhgeegjnprtttttrpnlllnnprtvvxxzzzxtrrtvxxxxxvttvvxzzvnga664448glprttxxzzzzzzvtrrrrrrtvvxxvplhc84242000000",
    "48aghhhgecegjlprrrpppnjjjllnnrvxxxxxzxvrpppttvvxxvvtvvxzxrlc6444448hnrrrrtvvxzzzxtrrrrrpprtvxxtngc642442200000",
    "8acghggecaacgjnpppnlljjjjlllnptxxzxxzxtrnnnrttvxxxvvvvvxvpha6422248gnrrrrrtttvvxvtrpprpppptvxvtng84248a8420000",
    "eeegecaa888aehlnnljjjjjllllllprvxzzzzxtrllnprtvxzxxvvtttrnhc8642248ejppppprrrttvvtrppnnllnptvtrnha648ege840000",
    "ehgga6446688cgjlljhhhjlnnnlllnrtvxxzzxtpllnrtvvxzzxvvtrppnjea886668chnppppppprrttrpnljhhjlnprrrnjeccejlje82000",
    "aeec8222688aaehhhggghjlnnnljlnprrtvvxvrpllnrvvxxxxxvtppnljhgeceeeccehlnnpnnnnpprrpnjhgghjlnnpppnljhhjnpnha6000",
    "8cca60048aaaaceggeeghjjlljhhjlnprrtttrpnllntvxxvvvxvtpnlhhhhghjjhggghlnnnnlllnppppnhgghjllnnnpnnnnnnnrrpje6000",
    "8a884028egeccceeeeeghhhhhhggjlnrttttrppnnnptvvvtttvtrpnjgeghjlnnljhhhlnnnnlllnppppnjhhllnnnnnpnnpppprttpjc8200",
    "aa86424chjhgeeegggghhggggeegjnptxxxvrppppprvvvtrrrtrrplheeehlnppnljjhjnnnnnnpprrrrnljlnpppppppppprrrrttnha6000",
    "ec88446cjljhggghjhhjhhgggeghlnrxzzzvtrrtttttttrppppnnnlheeehlnppnljhhjlnnppprtttrrpllnppppppppppprrrrrrle62000",
    "ghca668ejlljjjllllljjhggghhlnptxzzzvtrtvxvttrrppnljjjjjgeegjnnppnjhgghllnnprrtttrrpnnnpppppppppppppprpnha40000",
    "gheca88chjjlnppppnljhggggjlnprvzzzzvtrtxxvtrrppnllhhhhhgghjlnnnnljggghllnnprtttrrrrrpppppppppppppppppnlg820000",
    "gecea88cehhlprttrnlhgeeghlnprtxzzzzvvtvxxvtrrpppnnljjjjjjjllljllnjhhjllnnpprrrrrrrttrrppppnnnpppnnnppnje620000",
    "eecca888cghlrvvtrnjggeegjnprtvxzzzzvvvxxxvvtrrrrrrpnnnnnllhgeegjnnlllnnnppprrrrrrtttrrpppnnnnnpnnllnnnjc600000",
    "acaca88acghntvvvrnjhggghjnrvxzzzzzzvvxxzxxxvtrttvvttrrrpnhe866chnpnnpppprrrttrrrrrrrrrpppnnnnnnlljjlllha400000",
    "886a8aacehjptvvvtplljjhhlptxzzzzzzxvvxzzxxvvttxxzxxxvtrplg82028glppprrttttttrrrrrrprrpppnnnnnlljhgghjhea400000",
    "864688acgjnptvvxvtpppnljlptzzzzzzzxvvzzzxvvvxxzzzzzzzvtpje60006elprrttvxxvvtrpppnnnpppppnnnllhgecaacggea622000",
    "8424668aglnptvxzzvtrrplllptzzzzzzzxvvzzzxxxzzzzzzzzzzztnha40006elrtvvvxxxvvrpnnnljjlnnnnnlljgca86668cggea64022",
    "4402246aglnptvzzzxvrrpnlnptxzzzzzzvvvxzzxzzzzzzzzzzzzztlga40028gnrvxxxxxxtrnllljhhhjlljjjhgea6444224aegga62022",
    "84000268gjnptvzzzzvtrpnlnprvxzzzzxvvvvxxxzzzzzzzzzzzzztlga4006cjptvxxxxxvpnjjjjhhhhjjhgeeec8420220026acc820000",
    "84000248ejlptvxzzzxtrpljlprvvvvxxxvtttvxzzzzzzzzzzzzzztnhe844aglptvxxxvvrnlhhhhghhjljhcaa862002642002666200000",
    "a6222248chjnrvxxxxvtrnjhhnrttttvvvvtttvzzzzzzzzzzzzzzzvplga66ejprtvvvtrpnlljhhgghjlnlhea8620026a84000000000000",
    "gc86466acgjnrvxxxvtrplgegjnppprtvvtrrtxzzzzzzzzzzzzzzzzvphc68gnrrtttrpnlllnljhgggjlnnlhc862004aee8400000000000",
    "jhca88acegjnrtxxvtrrplgccehjjlnprrrprvzzzzzzzzzzzzzzzzzzrjc8ahnrrttrpnljjlnnljhgghjlnljhea646aghhe820000022000",
    "ljccaceggjjnrtvxvtrrplgaaaeeghjnppnprvzzzzzzzzzzzzzzzzzzvleacjprrrrpnljjjlnnnljjhhjlnnljhgeccgjljga20000024222",
    "ljccceghjllnrrvvvvtrplga88accegjjljlptxzzzzzzzzzzzzzzzzzvnhegjnpppnnnljhjlnnnnnljjjllljjjjjhhjllje820000002222",
    "geacegjlnnnpprttvvvtpjea8888aaegghhjnrvzzzzzzzzzzzzzzzzzvplhhjllljjlnnljjlnnnnnnljjjjjhhjlllllljga400000000022",
    "aa6aghlnppppnpprrttrphe866888aceggghlrxzzzzzzzzzzzzzzzzxvrpnlljhgegjlnllllnnnnnnnllljhgghjjjjjhgc8400000000000",
    "864agjlnpppnllllnppnlga8668aaceggeghlrxzzzzzzzzzzzzzzzzvvtrppnjea8agjllllnnnnnnnnnnljgecegggeeca86400000000000",
    "4448glnnnlljhhhhhjjjhea888acgggggeeglpvzzzzzzzzzzzzzzzxvttrrrpje848cghhhjlnnnnnnppnljgeaaaaa886666422000000000",
    "8648gjllljhhgeeeegggec888aegjjhgeccgjptvxxxzzzzzzzzxxvtttrrrrple6468aaacgjlnnnnpppnjheca8888644444442200000000",
    "8648ehjjjggeecccceecca88acgjlljgeccgjnrrtrtzzzzzzzzvtttttrpppnhc86886444agjnnppppnlheca86688642224444222000000",
    "a868aegggeccccaaacccca88acgjlljgecegjnpppprxzzzzzzxtrrtvvrplhgc868aa62028ejnppppnljeccaa6688642244466442200000",
    "ea666acecccaaaaaaaccaa88acehjjhgcccghlnnnnptxzzzzxvrrrtxvtphea6448ca62028ejnprppnlhgegec8886444446688642200000",
    "gc664668aaaaaaa888aa88888acegggecccegjllllnrvvvvvttrrrtvvtpha60024884002aglpprppnljhhjhgca8844446688a864422000",
    "ec6644468aa8aaa8888888868aaceegggeccgjlllnnprrrttttrprttvtpjc40002442004cjnprrppnnllllljhec864446668aa86666200",
    "aa6644468aaaaaa8888aaa888aaceghjhgecgjlnnnnnppprtttrpprrtrpjc40000220028glppppppnnllllljhhea64446668aca88aa620",
    "884644468aaaaa8888aeeecaaaceghlpnjgghjnnpnnlnnnptttrpnpprpnha4200000048ejnppppppnljjjjjjjjgc644444468cceegga62",
    "44244446accaaaa888cgjhgeceghjlptrnjhjlnnnnlhhjnptttrpnnnnnjg8420000248ghlppppppnljeceggghjhe844444468ceggggc86",
    "42046688acccccaaaaejlljhhhjlnprvtpnlllnnljhgghlrtvtpnjjlllhc642000028ejlpppppppnlga88accgjjhc8666648aegggeeaac",
    "4204688aaccccccaacgjnnlljllnnprvtrpnlllljhgeeglrvvrnlhhjjjhc64200004aglnpppppppplga6668aehljhc88666acegeeccaac",
    "42048aaaccaacccacehlpppppppnnnptttrpnnljjhgeghlrvtrnheeeghgc84200024aglnpppprrrrpjc8888aehlnjgc8888ceeeaaacaac",
    "42048aaacaaacccacejnppppppplllnptttrpnlljjhhjlnrttrnjeeeegge842000248ejnppprrtvvtnheeeccehlnlhc8866acca8acgegg",
    "84248aaaaaaacccacejnprrrppnljjlprtttrpnnnllllnnprrrnjggggggea42000226chlpprrtvxzztnjhhhgeglnlhc866688888cgjhhg",
    "a62468aaaaaaccaacehlpppppnljhhlnrtvtrrrppnnppnnpprpnljjjjjhgc622222248glnprtvxzzzxrnnljhggjljga66444446aejnnjh",
    "e844468aaaaaaaaaacgjlnnnnnlhhhjnrtttttttrrrrpnnnnpnnlllllljgc84222224agjnprtvxxzzxtppnlheehjje844442224ahlnnjh",
    "ea66688aaaaaaaaa8aegjlllnlljhhjnrtttvvxxxxvtpnllllllllnnnljgca8642268ejlnprtvvvvvtrrpplheehjhe846686668ehlnhgg",
    "ecaaaaaaaaaaaaa888aehjjlllljhhlnrrttvxzzzzzxrplljjjjlnnnnljheca86448ehlnppprvvvttrrrppljgehjjga8accccacgjllgec",
    "ghghggecaaa88aa888acehjllljjjjlpprrtvzzzzzzztnjhhgghjnnpnlljhhgea86chnprpprrtvtrrppppnnlhhhlljgehhllljjjjhhc86",
    "jljllhgcca888aa8888aegjjjhhhjlnpppprvzzzzzzzrnhgeeghjnnpnllllllhecchlprrrpprttrrppppnnnnllllnlljlptttrpjgec862",
    "jnlnnjhecaaaaaa8888acghjhggghlnnpnnrvzzzzzzzrlheeeehjnnnljjlnnnljghlprrrrpprrrppppnnnnnnnnnnnnnlnrtvvtpjea8642",
    "gjlnnlhgeccccca8888acegggeeeghllnlnptzzzzzzxplheccehjnnnljjlnnnnnlnrttrrppppppppppnnnnnppppnnnnnprtvvrngc88642",
    "ehhlnljhggggeca88888aceeeccceghjlllnrvzzzzzvrnjeccehjnnnljjlnppppprvvtrrppppppppppppnnpprrppnnnpprttrnheccea86",
    "acgjlljjjjjhgea868888aceccaceeghlllnprxzzzzvrpjgcachjlnnnllnppppprtvvtrrpppppppppppppnpprrppnnppppppnjeccghgec",
    "8cehjjhhjljjhea8668888accaaaccegjlljlnrtzzzxvrlheacehjlnnnnpppppprrtttrrppppnppppprppppprppppppnnnnljgccgjnnjh",
    "8cehjhgghjjjhgc866888aacca88aaceghhhhjnrvzzzxtpjgcceghjlnnpprrprrrrrrrrppnnnnnppprrrrppppppppppnnnnljgeehnrrnl",
    "8acghgeceghjjhea88aaaaaaaaa888acceeeehlrvzzzzvrnjgeeeghjlnprrrrtttrrrrpppppnnpprrrrtrrrrrrpprrppnpnnnjjjnptrnl",
    "488ceecaaegjllhc88accaaacaaaa888aaaaehnrvzzzzxtrllhgeegjlnprrttvvvtrpppppppppprrrrrttttttrrrrrppppppppppprrrll",
    "4648aaa8aeglnnjea88ccccccccccaaa888aejptxzzzxvvtrpljgeehjlnpttvxxxtrpppppppppprrrrrvvvvttrrrrrpprrrrrrtrrrpnjh",
    "4404688aehjnnnlgc8aceeggggeccaaaa88aglrvxzzzxvvvvtpnjgeghjlprtvxxxvtrpppppppprrtrrrvxxxvtrprrrrrtttrrttrrpnlhg",
    "4402268cgllnpnlhcaaegjllljhecaaaa88chptxzzzzxvvxvvrplhgeegjnrrttvvttrppppppprrttrrrvxxvttrrrrrrrttttrttrrpnhhg",
    "4200268ejnnnnnnjeccgjnrttrnheaaa888ejpvxxzzzxvxxxvtpnjeccehlpprrrrrrrpppppppprrtrrrttvttrrrrrrrrrtttttttrpnljh",
    "220226aglnnnnnljgeehnrvzzxrlgca8868ejptvvxxxxvvxvvtpnheaacgjnnpnnprrrppnnppppprrrpppprrrrrrrppnnprrrrtvvtrpnll",
    "220004agllllllljgegjpvzzzzxpjea8868cjptttvvvvvvvvvtplgc88aehlnnnnprrpnlllnnnnpprpppnnnpprrrrpnljlnprrtvxvrpnll",
    "2400028ejjhhhhjjhghlptxzzzzrjea8888chnrtttvvxxvvxxvrlga88achlnnpprttpljjjlnnnnpppppnnnpprrrppljhhlppprvxvtpnjh",
    "8400048ejhgegghhhhhlprvzzzxrlgca888cglprttvxxxxxxxvrlgccccehlnpprtvvpljjjlnnnnppppppppppppppnlhggjnpprvxvrpnhg",
    "a82004agjjhegghhhhjlnprvxxtplhgec88cglnrtvxxxxxxxxvrlhhhhhhjnprrtvxvrnlllnnnnnpprrrrrrrpppppnlgegjnpprtvvrplhg",
    "gc6448cgjljhhhjlllllnnprttrpnljheaacejnrtvxzxxxxxvtpnlnnnnllnrttttvtrpnnnnnnllnprrtvvvtrppppljgehlppprtttrpnhg",
    "jhcaacehnnnllnnppnnlllnprrrrrrplheacejlptvxxvvvtttrpnprttrppprttttrrrppppnnljhjlprvxxxvrrppnlhggjprrpprrrppnjh",
    "plggeeglppppprrrrpljhjlprrtvvvtplgccehlprtvvvtttrrpnnptxxvtrrttttrrrrrppnnlgccehlptxxxvtrrpnjhhjlprrppprrppnll",
    "pnjhggjnrtttttttrpjhghlprtvxxxvtpjecehlprttttvttrrppprvxxxvtttttrrrrrrppnljc648ejnrtvvttrrpnlllnpprrppppppppll",
    "rpllggjptvxvvvvtrlhgehprttvxzxxtrjecehlprtttvvvvtrrpprvxzzxxvvttrrrrrrrpplha424aglptttttrrppppppprrrppprrrrnnl",
    "rnjjhhjntvxvvttrnjgeejnrtrrttttrnjeaehllnnnrttvtrnnnnrtvxxvvttrrrrrnnnnlllha4048gjlnnnnnnnlnnrrnnllnlllnnnnnnl",
    "ppjlhhlnrvxxvrrnnhecclnrrrnnrrrnnhecchllnnnnrrrrrnllnrvvxxvvrnnrrrnnnlllllec6268ehlllllllllnnnnnllllllllllljlh"
  ];
  const D = new Float32Array(COLS * ROWS);
  MAP.forEach((r, y) => { for (let x = 0; x < COLS; x++) D[y * COLS + x] = parseInt(r[x], 36) / 35; });
  const at = (u, v) => { // bilinear sample, u/v in map cells
    u = Math.max(0, Math.min(COLS - 1.001, u)); v = Math.max(0, Math.min(ROWS - 1.001, v));
    const x = u | 0, y = v | 0, fx = u - x, fy = v - y, i = y * COLS + x;
    return (D[i] * (1 - fx) + D[i + 1] * fx) * (1 - fy) + (D[i + COLS] * (1 - fx) + D[i + COLS + 1] * fx) * fy;
  };
  const RAMP = ['', '.', '.', '·', '·', ':', ':', '∴', '⁘', '⁙'];
  const cv = document.getElementById('asciiBg'); if (!cv) return;
  const ctx = cv.getContext('2d');
  function draw() {
    const vw = innerWidth, vh = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, vw, vh);
    const s = Math.max(vw / IW, vh / IH), ox = (vw - IW * s) / 2, oy = (vh - IH * s) / 2; // cover-fit like the old image
    const CW = 7, CH = 9;
    ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const buckets = RAMP.map(() => []);
    for (let py = CH / 2; py < vh; py += CH) for (let px = CW / 2; px < vw; px += CW) {
      const u = ((px - ox) / s) / IW * COLS - 0.5, v = ((py - oy) / s) / IH * ROWS - 0.5;
      const h = Math.sin(px * 12.9898 + py * 78.233) * 43758.5453; // fixed per-cell grain, no flicker
      const t = Math.max(0, Math.min(1, at(u, v) * 1.08 - 0.06 + ((h - Math.floor(h)) - 0.5) * 0.12));
      const k = Math.round(t * (RAMP.length - 1)); if (k) buckets[k].push(px, py);
    }
    lit = []; for (let k = 4; k < buckets.length; k++) lit.push(...buckets[k]); // brighter cells can twinkle
    buckets.forEach((pts, k) => {
      if (!pts.length) return;
      ctx.fillStyle = `rgba(196,188,255,${(0.16 + 0.5 * k / (RAMP.length - 1)).toFixed(3)})`;
      for (let i = 0; i < pts.length; i += 2) ctx.fillText(RAMP[k], pts[i], pts[i + 1]);
    });
  }
  let lit = [];
  let raf = 0; addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { draw(); sizeFx(); }); });
  draw();

  /* New Year sparkle: a second canvas over the glyphs. Lit glyphs twinkle gold, and every few seconds a
     distant firework blooms out of dots snapped to the same 7×9 glyph grid. Off for reduced motion,
     paused while stitching or when the tab is hidden. */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fx = document.createElement('canvas'); fx.className = 'halftone fx'; fx.setAttribute('aria-hidden', 'true');
  cv.after(fx); const g = fx.getContext('2d');
  const CW = 7, CH = 9, COLORS = ['243,226,189', '217,179,108', '255,247,226', '196,188,255', '255,182,214'];
  let W = 0, H = 0;
  function sizeFx() {
    const dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    fx.width = Math.round(W * dpr); fx.height = Math.round(H * dpr); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  }
  sizeFx();
  const twinkles = [], sparks = [], rockets = []; let nextBurst = 700, last = 0, timer = 0;
  const snap = (x, y) => [Math.round((x - CW / 2) / CW) * CW + CW / 2, Math.round((y - CH / 2) / CH) * CH + CH / 2];
  const pick = a => a[(Math.random() * a.length) | 0];
  function launch(now, near) { // a little rocket climbs, leaving a dotted trail, then pops
    const tx = near ? near[0] + (Math.random() - 0.5) * 220 : W * (0.08 + Math.random() * 0.84);
    const ty = near ? near[1] + (Math.random() - 0.5) * 120 : H * (0.08 + Math.random() * 0.48);
    rockets.push({ x0: tx + (Math.random() - 0.5) * 60, y0: Math.min(H + 10, ty + 170 + Math.random() * 120), tx, ty, t0: now, dur: 520 + Math.random() * 260 });
  }
  function burst(now, cx, cy) {
    const c1 = pick(COLORS), c2 = Math.random() < 0.45 ? pick(COLORS) : c1, shape = Math.random();
    const n = 30 + ((Math.random() * 16) | 0), r = 70 + Math.random() * 80;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      let dx, dy;
      if (shape < 0.18) { dx = 16 * Math.pow(Math.sin(t), 3) / 17; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17; } // a heart
      else if (shape < 0.34) { dx = Math.cos(t); dy = Math.sin(t); } // a clean ring
      else { const k = 0.6 + Math.random() * 0.4; dx = Math.cos(t + Math.random() * 0.2) * k; dy = Math.sin(t + Math.random() * 0.2) * k; } // a peony
      sparks.push({ cx, cy, dx, dy, sp: r, t0: now, life: 1500 + Math.random() * 700, col: i % 2 ? c2 : c1, crackle: Math.random() < 0.4 });
    }
    sparks.push({ cx, cy, dx: 0, dy: 0, sp: 0, t0: now, life: 420, col: '255,250,236', core: 1 });
  }
  function frame(now) {
    timer = 0;
    const dt = Math.min(64, now - (last || now)); last = now;
    g.clearRect(0, 0, W, H);
    // twinkles: a few lit glyphs at a time swell and fade
    if (lit.length && twinkles.length < 30 && Math.random() < 0.55) {
      const i = ((Math.random() * lit.length / 2) | 0) * 2;
      twinkles.push({ x: lit[i], y: lit[i + 1], t0: now, life: 900 + Math.random() * 1400, gold: Math.random() < 0.7 });
    }
    for (let i = twinkles.length - 1; i >= 0; i--) {
      const t = twinkles[i], p = (now - t.t0) / t.life; if (p >= 1) { twinkles.splice(i, 1); continue; }
      const a = Math.sin(p * Math.PI);
      g.fillStyle = `rgba(${t.gold ? '243,226,189' : '255,255,255'},${(a * 0.85).toFixed(3)})`;
      g.fillText(a > 0.6 ? '✦' : '·', t.x, t.y);
    }
    // a new firework every second or two, sometimes a pair
    nextBurst -= dt;
    if (nextBurst <= 0 && rockets.length < 4) {
      launch(now); if (Math.random() < 0.3) { const r = rockets[rockets.length - 1]; setTimeout(() => launch(performance.now(), [r.tx, r.ty]), 240); }
      nextBurst = 900 + Math.random() * 1500;
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i], p = (now - r.t0) / r.dur;
      if (p >= 1) { rockets.splice(i, 1); burst(now, r.tx, r.ty); continue; }
      for (let k = 0; k < 5; k++) { // the head and a fading tail
        const q = Math.max(0, p - k * 0.06), e = 1 - Math.pow(1 - q, 2);
        const [x, y] = snap(r.x0 + (r.tx - r.x0) * e, r.y0 + (r.ty - r.y0) * e);
        g.fillStyle = `rgba(255,240,210,${((1 - k / 5) * 0.8).toFixed(3)})`;
        g.fillText(k ? '.' : '·', x, y);
      }
    }
    // sparks drift outward, sag a little, flicker as they die
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i], p = (now - s.t0) / s.life; if (p >= 1) { sparks.splice(i, 1); continue; }
      if (s.crackle && p > 0.55 && Math.random() < 0.35) continue;
      const e = 1 - Math.pow(1 - p, 3), d = s.sp * e;
      const [x, y] = snap(s.cx + s.dx * d, s.cy + s.dy * d + 30 * p * p);
      const a = s.core ? (1 - p) * 0.95 : Math.min(1, p * 8) * Math.pow(1 - p, 1.4) * 0.92;
      g.fillStyle = `rgba(${s.col},${a.toFixed(3)})`;
      g.fillText(s.core ? '✺' : p < 0.18 ? '✦' : p < 0.45 ? '∗' : p < 0.75 ? '·' : '.', x, y);
    }
    schedule();
  }
  const active = () => !reduce.matches && !document.hidden && !document.body.classList.contains('in-studio');
  function schedule() {
    if (timer) return;
    if (!active()) { g.clearRect(0, 0, W, H); last = 0; timer = setTimeout(() => { timer = 0; schedule(); }, 600); return; }
    timer = setTimeout(() => requestAnimationFrame(frame), 33); // ~30fps is plenty for distant sparkle
  }
  schedule();
})();
