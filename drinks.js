/* ------------------------------------------------------------------
   Drink assembly data for v2 — kept separate so patterns.js stays frozen.
   steps:  each thread colour (DMC code) is an ingredient, unlocked in order.
           kind ∈ glass | spirit | mixer | ice | garnish (label adapts per drink).
   recipe: ingredients (amount + item), method, glass — printed on the card back.
------------------------------------------------------------------- */
const STEP_ICONS = { glass: '▽', spirit: '◉', mixer: '≈', ice: '◇', garnish: '✿' };

const DRINKS = {
  'negroni-twist': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Bucket coupe', codes: ['415'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Gin & Campari', codes: ['3371', '816'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Sweet vermouth', codes: ['321', '608', '740', '742'] },
      { kind: 'garnish', title: 'Garnish', sub: 'Orange peel & glint', codes: ['350', 'E168'] },
    ],
    recipe: {
      glass: 'Bucket coupe, chilled',
      ingredients: [['30 ml', 'London dry gin'], ['30 ml', 'Campari'], ['30 ml', 'Sweet vermouth'], ['1', 'Wide orange peel']],
      method: ['Stir gin, Campari and vermouth over ice for 20 seconds.', 'Strain into the chilled coupe.', 'Express the orange peel over the top and drape it over the rim.'],
    },
  },
  'emerald-martini': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Martini', codes: ['798'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Gin', codes: ['3812', '958'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Dry vermouth & chartreuse', codes: ['959'] },
      { kind: 'ice', title: 'Chill', sub: 'Frosted tip & stem', codes: ['964', 'B5200'] },
      { kind: 'garnish', title: 'Garnish', sub: 'Olive on a pick', codes: ['471', '3348', '437', 'E168'] },
    ],
    recipe: {
      glass: 'Martini glass, frozen',
      ingredients: [['60 ml', 'Gin'], ['10 ml', 'Dry vermouth'], ['1 dash', 'Green chartreuse'], ['1', 'Green olive']],
      method: ['Stir gin, vermouth and chartreuse over plenty of ice until very cold.', 'Strain into the frozen glass.', 'Skewer the olive and rest it across the rim.'],
    },
  },
  'pink-rocks': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Heavy rocks glass', codes: ['415', '762', 'Ecru'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Tequila & hibiscus', codes: ['550', '915'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Pink grapefruit', codes: ['3804', '3706'] },
      { kind: 'ice', title: 'Ice', sub: 'Two big cubes', codes: ['3708', '3770'] },
      { kind: 'garnish', title: 'Garnish', sub: 'A glint on the rim', codes: ['E168'] },
    ],
    recipe: {
      glass: 'Heavy rocks glass',
      ingredients: [['50 ml', 'Blanco tequila'], ['30 ml', 'Pink grapefruit juice'], ['15 ml', 'Hibiscus syrup'], ['2', 'Large ice cubes']],
      method: ['Add the ice cubes to the glass.', 'Pour in the tequila and grapefruit.', 'Drizzle the hibiscus syrup down the side so it settles at the top.'],
    },
  },
  'old-fashioned': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Tapered rocks', codes: ['415', '762', '799', '3747'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Bourbon', codes: ['814', '321'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Sugar & bitters', codes: ['608', '742'] },
      { kind: 'ice', title: 'Ice', sub: 'One clear cube', codes: ['3770', 'B5200'] },
      { kind: 'garnish', title: 'Garnish', sub: 'Cherry-wood stirrer', codes: ['350', '352'] },
    ],
    recipe: {
      glass: 'Tapered rocks glass',
      ingredients: [['60 ml', 'Bourbon'], ['1', 'Sugar cube'], ['3 dashes', 'Angostura bitters'], ['1', 'Large clear ice cube']],
      method: ['Muddle the sugar cube with the bitters and a splash of water.', 'Add the ice and the bourbon.', 'Stir for 30 seconds and leave the stirrer in.'],
    },
  },
  'bordeaux': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Bordeaux bowl', codes: ['3706', '3708', '3746', '3806'] },
      { kind: 'spirit', title: 'Pour', sub: 'The bright top', codes: ['3804', '602', '600'] },
      { kind: 'mixer', title: 'Breathe', sub: 'Deepening to plum', codes: ['816', '814', '550'] },
      { kind: 'garnish', title: 'Shine', sub: 'Light on the rim', codes: ['E168'] },
    ],
    recipe: {
      glass: 'Bordeaux wine glass',
      ingredients: [['150 ml', 'Red Bordeaux'], ['20 min', 'In a decanter'], ['16 °C', 'Serving temperature']],
      method: ['Decant the wine and let it breathe for 20 minutes.', 'Pour to the widest part of the bowl.', 'Swirl once and serve.'],
    },
  },
  'aviation': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Goblet', codes: ['415', '3865'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Gin & violette', codes: ['939', '797'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Maraschino & lemon', codes: ['799', '3325'] },
      { kind: 'ice', title: 'Shake', sub: 'The clouds', codes: ['3753'] },
      { kind: 'garnish', title: 'Garnish', sub: 'Rosemary sprig', codes: ['987', '989', 'E168'] },
    ],
    recipe: {
      glass: 'Goblet, chilled',
      ingredients: [['45 ml', 'Gin'], ['15 ml', 'Maraschino liqueur'], ['10 ml', 'Crème de violette'], ['20 ml', 'Fresh lemon juice'], ['1', 'Rosemary sprig']],
      method: ['Shake everything except the rosemary hard over ice.', 'Double-strain into the chilled goblet.', 'Clap the rosemary between your palms and stand it in the glass.'],
    },
  },
  'manhattan-rose': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Coupe', codes: ['415', '3348', '3747', '340'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Rye', codes: ['3834', '3835'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Vermouth & rose bitters', codes: ['3836', '554', '3708'] },
      { kind: 'garnish', title: 'Garnish', sub: 'Cherry on the edge', codes: ['666', '987', 'E168'] },
    ],
    recipe: {
      glass: 'Coupe, chilled',
      ingredients: [['50 ml', 'Rye whiskey'], ['25 ml', 'Rosso vermouth'], ['2 dashes', 'Rose bitters'], ['1', 'Cocktail cherry']],
      method: ['Stir rye, vermouth and bitters over ice until silky.', 'Strain into the chilled coupe.', 'Perch the cherry on the rim.'],
    },
  },
  'midori-sour': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Hurricane', codes: ['415', '762', '964'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Melon liqueur & vodka', codes: ['906', '958', '959'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Lemon & soda', codes: ['3078', '307', '704'] },
      { kind: 'garnish', title: 'Garnish', sub: 'Lemon wedge', codes: ['973', '744', 'E168'] },
    ],
    recipe: {
      glass: 'Hurricane glass',
      ingredients: [['40 ml', 'Melon liqueur'], ['20 ml', 'Vodka'], ['25 ml', 'Fresh lemon juice'], ['Top', 'Soda water'], ['1', 'Lemon wedge']],
      method: ['Shake melon liqueur, vodka and lemon over ice.', 'Strain into the ice-filled hurricane glass.', 'Top with soda and hook the lemon wedge on the rim.'],
    },
  },
  'sunset-fizz': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Tulip & straw', codes: ['415'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Aperitivo', codes: ['3371', '333', '340'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Peach liqueur', codes: ['3609', '3706', '352'] },
      { kind: 'ice', title: 'Fizz', sub: 'Prosecco top', codes: ['945', '951'] },
      { kind: 'garnish', title: 'Garnish', sub: 'A glint', codes: ['E168'] },
    ],
    recipe: {
      glass: 'Tall tulip glass',
      ingredients: [['30 ml', 'Bitter aperitivo'], ['15 ml', 'Peach liqueur'], ['Top', 'Prosecco'], ['1', 'Paper straw']],
      method: ['Pour the peach liqueur into the glass.', 'Top slowly with prosecco.', 'Float the aperitivo over the back of a spoon and add the straw.'],
    },
  },
  'golden-lager': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Pint', codes: ['762', '352', '3761', 'B5200'] },
      { kind: 'spirit', title: 'Pour', sub: 'The gold', codes: ['3822', '725', '742'] },
      { kind: 'mixer', title: 'Settle', sub: 'Honey to pale', codes: ['743', '3821', '745', '3770'] },
      { kind: 'ice', title: 'Head', sub: 'Two fingers of foam', codes: ['3865'] },
      { kind: 'garnish', title: 'Shine', sub: 'A glint', codes: ['E168'] },
    ],
    recipe: {
      glass: 'Pint glass',
      ingredients: [['500 ml', 'Cold lager'], ['45°', 'Tilted pour'], ['2 fingers', 'Of head']],
      method: ['Hold the glass at 45° and pour down the side.', 'Straighten the glass halfway through.', 'Finish the pour straight down for a two-finger head.'],
    },
  },
  'cuba-libre': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Highball', codes: ['415', '762', 'B5200', '666'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Aged rum', codes: ['738', '739', '3770'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Cola', codes: ['3371', '898', '801', '434', '436'] },
      { kind: 'garnish', title: 'Garnish', sub: 'Two straws & glint', codes: ['318', 'E168'] },
    ],
    recipe: {
      glass: 'Highball glass',
      ingredients: [['50 ml', 'Aged rum'], ['120 ml', 'Cola'], ['½', 'Lime, squeezed'], ['2', 'Straws']],
      method: ['Fill the highball with ice and squeeze in the lime.', 'Add the rum.', 'Top with cola, stir once and add two straws.'],
    },
  },
  'lime-kamikaze': {
    steps: [
      { kind: 'glass', title: 'Glass', sub: 'Shot glass', codes: ['415', '3747', '3746'] },
      { kind: 'spirit', title: 'Spirit', sub: 'Vodka', codes: ['772', '3348'] },
      { kind: 'mixer', title: 'Mixer', sub: 'Triple sec & lime', codes: ['907', '704'] },
      { kind: 'garnish', title: 'Garnish', sub: 'Lime wedge & glint', codes: ['906', 'E168'] },
    ],
    recipe: {
      glass: 'Shot glass',
      ingredients: [['20 ml', 'Vodka'], ['10 ml', 'Triple sec'], ['10 ml', 'Fresh lime juice'], ['1', 'Lime wedge']],
      method: ['Shake everything hard over ice.', 'Strain into the shot glass.', 'Sit the lime wedge on the rim.'],
    },
  },
};
