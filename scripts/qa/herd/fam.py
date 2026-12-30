FAM='''animals: Birds, Farm animals, Baby animals, Woodland animals, Small pets, Safari animals, Big cats, Australian animals, Reptiles, Dog breeds, Fish, Sea creatures, Insects, Myth creatures
food: Fruits, Berries, Vegetables, Soups, Pizza toppings, Sauces, Herbs, Spices, Nuts, Desserts, Sweets, Ice cream flavors, Breads, Breakfast foods, Breakfast cereal words, Cheeses, Cuts and meats, Sandwich types, Egg styles, Pasta shapes, Hot drinks, Soft drinks, Tastes, Cooking methods
plants: Trees, Tree parts, Flowers, Flower parts, Spring things
wear: Clothing, Hats, Footwear, Fabrics, Jewelry, Textures
places: Buildings, Homes, Rooms, House parts, Castle parts, Shops, Furniture, Building materials, Farm places
people: Jobs, Ranks, Royalty, Fairy tale folk, Family, Hero words, Friend words, Circus acts
play: Sports, Water sports, Things with balls, Martial arts, Golf words, Tennis words, Football words, Gym words, Yoga words, Board games, Card games, Playing card words, Chess pieces, Toys, Puzzle words
riches: Metals, Medal words, Treasure words, Gemstones, Crystals, Rocks, Money words, Banking words
nature: Weather, Storms, Cold words, Wet words, Hot words, Fire words, Lights, Bright words, Cloud types, Landforms, Oceans and seas, Rivers, Energy sources
travel: Vehicles, Boats, Flying things, Car parts, Bike parts, Plane parts, Ship parts, Road things
language: Parts of speech, Punctuation, Poem forms, Book parts, Story words, Newspaper words, Paper things, Languages, Greek letters, Greetings, Goodbyes, Yes words, Ways to talk, Ways to laugh, Ways to walk, Sounds, Music styles, Dances, Instruments, Theater words, TV words, Film genres, Internet words
measure: Numbers, Order words, Math words, Units, Time words, Seasons and months, Big words, Small words, Fast words, Position words, Directions, Shapes, 3D shapes
body: Body parts, Face parts, Bones, Organs, Hospital words, Feelings
things: Kitchen tools, Pots and pans, Table items, Containers, Cleaning things, Bathroom items, Bedtime things, Office items, School things, Art supplies, Tools, Garden tools, Lab gear, Camping gear, Gadgets, Gift wrap things, Party things, Winter holiday things, Things you tie, Beach things
geo: Countries, US states, World capitals
themes: Planets, Space things, Star signs, Night things, Spooky things, Magic words, Pirate things, Knight gear, Detective words, Courtroom words, Election words, Robot words
color: Colors, Reds'''
F={}
for l in FAM.split('\n'):
    k,v=l.split(': ')
    for c in v.split(', '): F[c]=k
# extra forbidden pairs across families (known leaks)
BAD=[('Trees','Nuts'),('Trees','Fruits'),('Herbs','Flowers'),('Jewelry','Gemstones'),('Jewelry','Treasure words'),('Royalty','Chess pieces'),('Royalty','Playing card words'),('Instruments','Sounds'),('Fire words','Lights'),('Flying things','Birds'),('Flying things','Insects'),('Space things','Flying things'),('Planets','Metals'),('Feelings','Tastes'),('Farm places','Farm animals'),('Vegetables','Flowers'),('Body parts','Tree parts'),('Body parts','Car parts')]
COLORISH=set('lemon peach rose gold silver bronze cream emerald ruby jade coral turquoise amber cherry chestnut hazel slate steel copper mint cocoa mocha coffee chocolate lilac navy tan rust sand ivory pearl sapphire wine apricot tangerine aqua teal charcoal brick sky grass snow honey caramel toffee lavender violet orange lime plum olive mustard salmon blue green cotton'.split())
