/* THE AGRICULTURAL CHRONICLE — marketplace catalogue
   Every tool carries the fields the Explore filters, pricing tables and
   access panels need. Text is deliberately practical: farmers browse by crop,
   problem, region, language and device, not only by product name. */

const baseProducts = [
  {
    id:'rootsense', name:'RootSense Pro', cat:'Soil health and testing', sub:'Soil sensors',
    price:249, rating:4.9, reviews:182, seller:'AgroSense', emoji:'📡', badge:'Bestseller', type:'hardware',
    desc:'Multi-depth soil sensor tracking moisture, temperature, salinity and nutrients. LoRa connectivity with a 2-year battery life.',
    highlights:['3 depths: 10 / 30 / 60 cm','Readings every 15 minutes','Open API for your farm software','2-year warranty'],
    pricingModel:'Paid', crops:['Maize','Wheat','Vegetables','Orchards'],
    regions:['Africa','Europe','North America','Global'], languages:['English','French','Portuguese'],
    platforms:['iOS','Android','Web','Hardware'], problems:['dry soil','salinity','nutrient loss','irrigation timing'],
    offline:'Full offline logging — syncs later', addedAt:'2026-11-18', featured:true,
    site:'agrosense.example/rootsense', hq:'Nairobi, Kenya', since:'2019', support:'support@agrosense.example',
    previews:['dashboard','map','sensor']
  },
  {
    id:'dripiq', name:'DripIQ Controller', cat:'Irrigation and water management', sub:'Controllers',
    price:245, rating:4.6, reviews:97, seller:'IrrigaLab', emoji:'💧', badge:'Popular', type:'hardware',
    desc:'Smart irrigation scheduling that uses live soil data to cut water usage by up to 30%.',
    highlights:['Automatic scheduling','Water usage dashboard','Works with most drip systems','1-year warranty'],
    pricingModel:'Paid', crops:['Vegetables','Orchards','Maize','Coffee'],
    regions:['Africa','Europe','Asia','Global'], languages:['English','French','Spanish'],
    platforms:['iOS','Android','Hardware'], problems:['water waste','overwatering','pump scheduling'],
    offline:'Schedules stored on device', addedAt:'2026-10-30', featured:false,
    site:'irrigalab.example/dripiq', hq:'Cape Town, South Africa', since:'2021', support:'hello@irrigalab.example',
    previews:['dashboard','map','report']
  },
  {
    id:'drone', name:'Survey Drone Air 2', cat:'Precision agriculture', sub:'Remote sensing',
    price:1120, rating:4.8, reviews:63, seller:'SkyField', emoji:'🛸', badge:'New', type:'hardware',
    desc:'Lightweight survey drone with NDVI imaging for crop health mapping and field scouting.',
    highlights:['20-minute flight time','NDVI crop health maps','GPS auto-route','Includes 2 batteries'],
    pricingModel:'Paid', crops:['Maize','Wheat','Rice','Orchards'],
    regions:['Africa','Europe','North America','South America','Global'], languages:['English','Spanish','Portuguese'],
    platforms:['iOS','Android','Hardware'], problems:['crop health mapping','field scouting','ndvi','yield zones'],
    offline:'Flight plans offline, maps sync later', addedAt:'2026-11-26', featured:true,
    site:'skyfield.example/air2', hq:'Stellenbosch, South Africa', since:'2022', support:'support@skyfield.example',
    previews:['map','sensor','report']
  },
  {
    id:'ledger', name:'FarmLedger Cloud', cat:'Farm financial management', sub:'Bookkeeping',
    price:29, rating:4.7, reviews:338, seller:'LedgerLabs', emoji:'📱', badge:'Top rated', type:'software',
    desc:'Plan tasks, log inputs and generate compliance reports from one simple dashboard.',
    highlights:['Offline field logging','Compliance reports','Team access included','14-day free trial'],
    pricingModel:'Subscription', crops:['Mixed farm','Maize','Livestock','Vegetables'],
    regions:['Africa','Europe','North America','Global'], languages:['English','French','Portuguese'],
    platforms:['Web','iOS','Android'], problems:['paper records','compliance','input costs','farm accounts'],
    offline:'Offline field logging', addedAt:'2026-09-14', featured:false,
    site:'ledgerlabs.example/cloud', hq:'Kigali, Rwanda', since:'2020', support:'team@ledgerlabs.example',
    previews:['dashboard','report','table']
  },
  {
    id:'forecast', name:'Forecast Hub', cat:'Weather and climate', sub:'Forecasts',
    price:79, rating:4.9, reviews:152, seller:'WeatherRoot', emoji:'🌤️', badge:'Editors pick', type:'software',
    desc:'Hyperlocal weather alerts and frost warnings up to 48 hours in advance.',
    highlights:['Field-level forecasts','Frost and hail alerts','SMS and push notifications','Annual subscription'],
    pricingModel:'Subscription', crops:['Wheat','Maize','Rice','Orchards','Vegetables'],
    regions:['Africa','Europe','Asia','Global'], languages:['English','French','Swahili','Spanish'],
    platforms:['Web','iOS','Android','SMS'], problems:['frost','hail','rain timing','spray windows'],
    offline:'Cached forecasts for 24 hours', addedAt:'2026-10-02', featured:true,
    site:'weatherroot.example/hub', hq:'Accra, Ghana', since:'2018', support:'info@weatherroot.example',
    previews:['map','dashboard','report']
  },
  {
    id:'bee', name:'BeeActivity Monitor', cat:'Livestock management', sub:'Animal health',
    price:134, rating:4.5, reviews:41, seller:'PollinateCo', emoji:'🐝', badge:'Eco pick', type:'hardware',
    desc:'Track pollinator activity and hive health with low-power wireless sensors.',
    highlights:['Hive temperature sensing','Pollinator counters','6-month battery','Mobile alerts'],
    pricingModel:'Paid', crops:['Orchards','Vegetables','Coffee'],
    regions:['Africa','Europe','Global'], languages:['English','French'],
    platforms:['iOS','Android','Hardware'], problems:['pollination','hive health','pest pressure'],
    offline:'Local storage, weekly sync', addedAt:'2026-08-22', featured:false,
    site:'pollinateco.example/monitor', hq:'Nakuru, Kenya', since:'2023', support:'hello@pollinateco.example',
    previews:['sensor','dashboard','map']
  },
  {
    id:'soilkit', name:'SoilLab Starter Kit', cat:'Soil health and testing', sub:'Lab testing',
    price:89, rating:4.4, reviews:76, seller:'AgroSense', emoji:'🧪', badge:'', type:'hardware',
    desc:'A hands-on soil testing kit with lab-grade strips and a companion analysis app.',
    highlights:['20 sample strips','pH and NPK readings','Instant analysis app','Refill packs available'],
    pricingModel:'Paid', crops:['Maize','Wheat','Vegetables','Rice','Orchards'],
    regions:['Africa','Asia','Global'], languages:['English','French','Swahili'],
    platforms:['iOS','Android','Hardware'], problems:['soil ph','npk','nutrient planning','soil testing'],
    offline:'Readings stored offline', addedAt:'2026-07-11', featured:false,
    site:'agrosense.example/soillab', hq:'Nairobi, Kenya', since:'2019', support:'support@agrosense.example',
    previews:['sensor','report','table']
  },
  {
    id:'solar', name:'SolarFlow Manager', cat:'Irrigation and water management', sub:'Pumps and power',
    price:199, rating:4.6, reviews:54, seller:'SunField', emoji:'☀️', badge:'', type:'hardware',
    desc:'Monitor and balance solar power output across your farm buildings and irrigation systems.',
    highlights:['Real-time output tracking','Load balancing','Battery health reports','2-year warranty'],
    pricingModel:'Paid', crops:['Mixed farm','Vegetables','Orchards'],
    regions:['Africa','Asia','Global'], languages:['English','French'],
    platforms:['Web','iOS','Android','Hardware'], problems:['energy costs','pump uptime','load shedding'],
    offline:'On-device monitoring', addedAt:'2026-06-19', featured:false,
    site:'sunfield.example/solarflow', hq:'Lagos, Nigeria', since:'2020', support:'sales@sunfield.example',
    previews:['dashboard','sensor','report']
  },
  {
    id:'cropwise', name:'CropWise Planner', cat:'Crop management', sub:'Planting and seeding',
    price:12, rating:4.7, reviews:126, seller:'FieldNote Labs', emoji:'🌱', badge:'New', type:'software',
    desc:'Season planner that turns rainfall, soil tests and rotation rules into a field-by-field planting calendar.',
    highlights:['Planting windows by field','Seed-rate calculator','Rotation and cover-crop rules','Works with SMS reminders'],
    pricingModel:'Freemium', crops:['Maize','Wheat','Soybean','Vegetables'],
    regions:['Africa','Asia','Global'], languages:['English','French','Swahili'],
    platforms:['Web','iOS','Android'], problems:['planting dates','seed rate','rotation planning','season planning'],
    offline:'Field plans available offline', addedAt:'2026-11-12', featured:true,
    site:'fieldnote.example/cropwise', hq:'Kampala, Uganda', since:'2022', support:'hello@fieldnote.example',
    previews:['dashboard','map','report']
  },
  {
    id:'harvestmate', name:'HarvestMate', cat:'Crop management', sub:'Harvest planning',
    price:39, rating:4.5, reviews:58, seller:'HarvestWorks', emoji:'🚜', badge:'New', type:'software',
    desc:'Coordinate harvest crews, machinery and drying capacity around the weather window.',
    highlights:['Harvest countdown','Crew and machine rosters','Moisture and drying log','Buyer collection slots'],
    pricingModel:'Subscription', crops:['Wheat','Maize','Rice','Coffee'],
    regions:['Africa','Europe','South America','Global'], languages:['English','Spanish','Portuguese'],
    platforms:['Web','Android'], problems:['harvest timing','labour planning','weather windows','drying capacity'],
    offline:'Roster and task list offline', addedAt:'2026-11-29', featured:false,
    site:'harvestworks.example/mate', hq:'São Paulo, Brazil', since:'2021', support:'support@harvestworks.example',
    previews:['dashboard','map','table']
  },
  {
    id:'herdwatch', name:'HerdWatch ID', cat:'Livestock management', sub:'Herd tracking',
    price:18, rating:4.6, reviews:143, seller:'HerdWatch Africa', emoji:'🐄', badge:'', type:'software',
    desc:'Individual animal records, breeding dates, treatments and movement permits in one herd register.',
    highlights:['Ear-tag and photo ID','Breeding and calving records','Treatment withdrawal alerts','Movement permit exports'],
    pricingModel:'Subscription', crops:['Livestock'], regions:['Africa','Global'],
    languages:['English','Swahili','French'], platforms:['iOS','Android','Web'],
    problems:['animal records','breeding','movement permits','livestock health'],
    offline:'Full herd register offline', addedAt:'2026-10-18', featured:false,
    site:'herdwatch.example/id', hq:'Nairobi, Kenya', since:'2017', support:'help@herdwatch.example',
    previews:['dashboard','sensor','table']
  },
  {
    id:'pasturbox', name:'PastureBox', cat:'Livestock management', sub:'Grazing',
    price:340, rating:4.4, reviews:37, seller:'PastureBox', emoji:'🐑', badge:'', type:'hardware',
    desc:'Solar-powered pasture gauges that show grass cover and rest periods paddock by paddock.',
    highlights:['Pasture cover readings','Paddock rest timers','Carrying-capacity estimate','Solar powered'],
    pricingModel:'Paid', crops:['Livestock'], regions:['Africa','South America','Global'],
    languages:['English','Portuguese','Spanish'], platforms:['Hardware','Android','iOS'],
    problems:['overgrazing','pasture rest','carrying capacity','grazing planning'],
    offline:'Readings cached on device', addedAt:'2026-09-30', featured:false,
    site:'pasturebox.example', hq:'Porto Alegre, Brazil', since:'2022', support:'team@pasturebox.example',
    previews:['map','sensor','report']
  },
  {
    id:'aquaflow', name:'AquaFlow Meter', cat:'Irrigation and water management', sub:'Water accounting',
    price:180, rating:4.5, reviews:64, seller:'AquaFlow Systems', emoji:'🌊', badge:'', type:'hardware',
    desc:'Accurate water metering and leak alerts for boreholes, canals and irrigation blocks.',
    highlights:['Pulse and ultrasonic meters','Leak and burst alerts','Abstraction reports','Low-power radio link'],
    pricingModel:'Paid', crops:['Vegetables','Rice','Orchards','Mixed farm'],
    regions:['Africa','Europe','Global'], languages:['English','French'],
    platforms:['Hardware','Android','Web'], problems:['water use','leaks','abstraction limits','water accounting'],
    offline:'Meter data stored locally', addedAt:'2026-08-04', featured:false,
    site:'aquaflow.example/meter', hq:'Toulouse, France', since:'2016', support:'support@aquaflow.example',
    previews:['dashboard','sensor','report']
  },
  {
    id:'climaterisk', name:'ClimateRisk Atlas', cat:'Weather and climate', sub:'Climate risk',
    price:0, rating:4.3, reviews:88, seller:'ClimateRisks', emoji:'🌍', badge:'Free', type:'software',
    desc:'Seasonal drought, flood and heat outlooks mapped to your district and farm boundaries.',
    highlights:['Seasonal risk maps','District-level outlooks','SMS summary option','Open data sources'],
    pricingModel:'Free', crops:['Maize','Wheat','Rice','Livestock'],
    regions:['Africa','Asia','Global'], languages:['English','French','Swahili'],
    platforms:['Web','SMS'], problems:['drought risk','flood risk','season planning','climate risk'],
    offline:'Downloadable district briefs', addedAt:'2026-11-21', featured:false,
    site:'climaterisks.example/atlas', hq:'Addis Ababa, Ethiopia', since:'2020', support:'info@climaterisks.example',
    previews:['map','report','dashboard']
  },
  {
    id:'harvestpay', name:'HarvestPay', cat:'Farm financial management', sub:'Credit and payments',
    price:15, rating:4.2, reviews:71, seller:'HarvestPay', emoji:'💳', badge:'', type:'software',
    desc:'Input credit, buyer payments and cash-flow forecasts built around the farming calendar.',
    highlights:['Input credit applications','Buyer payment tracking','Cash-flow forecast','Repayment reminders'],
    pricingModel:'Freemium', crops:['Maize','Rice','Coffee','Cotton','Vegetables'],
    regions:['Africa','Global'], languages:['English','Swahili','French'],
    platforms:['iOS','Android','Web'], problems:['cash flow','input finance','buyer payments','credit'],
    offline:'Receipts stored offline', addedAt:'2026-10-27', featured:false,
    site:'harvestpay.example', hq:'Lagos, Nigeria', since:'2021', support:'support@harvestpay.example',
    previews:['dashboard','table','report']
  },
  {
    id:'farmgate', name:'FarmGate Exchange', cat:'Agricultural marketplaces', sub:'Produce trading',
    price:0, rating:4.6, reviews:204, seller:'FarmGate', emoji:'🛒', badge:'Editors pick', type:'software',
    desc:'Verified produce marketplace connecting farmers to bulk buyers with transparent grades and prices.',
    highlights:['Verified buyer profiles','Grade and price board','Escrow payment option','SMS offers for feature phones'],
    pricingModel:'Freemium', crops:['Maize','Rice','Coffee','Cotton','Vegetables'],
    regions:['Africa','Asia','Global'], languages:['English','French','Swahili','Portuguese'],
    platforms:['Web','Android','SMS'], problems:['sell produce','price discovery','buyer access','market prices'],
    offline:'Offers cached for 24 hours', addedAt:'2026-11-24', featured:true,
    site:'farmgate.example/exchange', hq:'Kumasi, Ghana', since:'2019', support:'trade@farmgate.example',
    previews:['market','dashboard','table']
  },
  {
    id:'agriparts', name:'AgriParts Network', cat:'Agricultural marketplaces', sub:'Inputs and parts',
    price:0, rating:4.1, reviews:52, seller:'AgriParts Network', emoji:'🔧', badge:'', type:'software',
    desc:'Find nearby dealers for seed, fertiliser, bearings and machinery parts with price checks.',
    highlights:['Dealer directory','Part compatibility lookup','Price comparison','Delivery quotes'],
    pricingModel:'Free', crops:['Mixed farm','Maize','Wheat','Livestock'],
    regions:['Africa','Global'], languages:['English','French'],
    platforms:['Web','Android'], problems:['spare parts','input prices','supplier trust','machinery repair'],
    offline:'Dealer list downloadable', addedAt:'2026-09-08', featured:false,
    site:'agriparts.example', hq:'Lusaka, Zambia', since:'2020', support:'help@agriparts.example',
    previews:['market','table','dashboard']
  },
  {
    id:'mechshare', name:'MechShare', cat:'Farm machinery and mechanisation', sub:'Machinery sharing',
    price:25, rating:4.4, reviews:69, seller:'MechShare', emoji:'🚜', badge:'', type:'software',
    desc:'Book tractors, combine harvesters and implements from nearby owners and contractors.',
    highlights:['Machine availability map','Operator included option','Job quotes and deposits','Service history'],
    pricingModel:'Freemium', crops:['Maize','Wheat','Rice','Soybean'],
    regions:['Africa','Asia','Global'], languages:['English','Swahili'],
    platforms:['Web','Android','iOS'], problems:['machine hire','utilisation','seasonal demand','mechanisation'],
    offline:'Booking list offline', addedAt:'2026-10-09', featured:false,
    site:'mechshare.example', hq:'Nairobi, Kenya', since:'2021', support:'bookings@mechshare.example',
    previews:['market','map','dashboard']
  },
  {
    id:'tractorlink', name:'TractorLink Telematics', cat:'Farm machinery and mechanisation', sub:'Telematics',
    price:199, rating:4.7, reviews:91, seller:'TractorLink', emoji:'📶', badge:'', type:'hardware',
    desc:'Track machine hours, fuel use and fault codes across a mixed machinery fleet.',
    highlights:['Live machine hours','Fuel and idle reports','Fault-code alerts','Maintenance scheduler'],
    pricingModel:'Subscription', crops:['Mixed farm','Wheat','Maize','Soybean'],
    regions:['Europe','North America','South America','Global'], languages:['English','Spanish','Portuguese'],
    platforms:['Hardware','Web','Android'], problems:['machine downtime','fuel use','maintenance','fleet records'],
    offline:'On-device data buffer', addedAt:'2026-07-23', featured:false,
    site:'tractorlink.example', hq:'Des Moines, United States', since:'2015', support:'support@tractorlink.example',
    previews:['dashboard','map','sensor']
  },
  {
    id:'fieldacademy', name:'Field Academy', cat:'Agricultural education', sub:'Courses',
    price:9, rating:4.8, reviews:167, seller:'Field Academy', emoji:'🎓', badge:'', type:'software',
    desc:'Short practical courses on agronomy, livestock and farm business, built for phone learning.',
    highlights:['10-minute lessons','Offline downloads','Certificate on completion','Local-language captions'],
    pricingModel:'Subscription', crops:['Mixed farm','Maize','Vegetables','Livestock'],
    regions:['Global'], languages:['English','French','Swahili','Spanish'],
    platforms:['Web','iOS','Android'], problems:['skills gap','agronomy training','business skills','extension'],
    offline:'Lessons downloadable', addedAt:'2026-08-15', featured:false,
    site:'fieldacademy.example', hq:'Kigali, Rwanda', since:'2018', support:'learn@fieldacademy.example',
    previews:['course','dashboard','report']
  },
  {
    id:'extensionline', name:'Extension Line', cat:'Agricultural education', sub:'Advisory',
    price:0, rating:4.3, reviews:119, seller:'Extension Line', emoji:'📞', badge:'Free', type:'software',
    desc:'Ask a local extension officer a farming question by app or SMS and keep the answer with the field.',
    highlights:['SMS and app questions','Local officer network','Photo diagnosis','Seasonal advice library'],
    pricingModel:'Free', crops:['Maize','Rice','Vegetables','Livestock'],
    regions:['Africa','Asia','Global'], languages:['English','Swahili','French'],
    platforms:['Web','SMS'], problems:['expert advice','pest questions','season decisions','extension'],
    offline:'Advice library offline', addedAt:'2026-11-05', featured:false,
    site:'extensionline.example', hq:'Kampala, Uganda', since:'2022', support:'ask@extensionline.example',
    previews:['chat','report','dashboard']
  },
  {
    id:'pesteye', name:'PestEye Scout', cat:'Pest and disease management', sub:'Scouting',
    price:19, rating:4.6, reviews:84, seller:'PestEye', emoji:'🐛', badge:'', type:'software',
    desc:'Geo-tagged scouting records and pest threshold alerts for field teams and cooperatives.',
    highlights:['Offline scouting forms','Pest threshold alerts','Heat maps by field','Team task assignment'],
    pricingModel:'Subscription', crops:['Maize','Cotton','Vegetables','Orchards'],
    regions:['Africa','Asia','Global'], languages:['English','French','Portuguese'],
    platforms:['iOS','Android','Web'], problems:['pest outbreaks','scouting records','threshold alerts','crop protection'],
    offline:'Scouting works offline', addedAt:'2026-10-22', featured:false,
    site:'pesteye.example/scout', hq:'Dar es Salaam, Tanzania', since:'2020', support:'support@pesteye.example',
    previews:['map','sensor','report']
  },
  {
    id:'leafdoc', name:'LeafDoc Diagnose', cat:'Pest and disease management', sub:'Diagnostics',
    price:8, rating:4.4, reviews:96, seller:'LeafDoc', emoji:'🍃', badge:'New', type:'software',
    desc:'Photograph a damaged leaf and get likely causes, confidence levels and treatment options.',
    highlights:['Photo diagnosis','Confidence rating','Organic and chemical options','Share with an agronomist'],
    pricingModel:'Freemium', crops:['Maize','Rice','Vegetables','Orchards','Coffee'],
    regions:['Global'], languages:['English','French','Spanish'],
    platforms:['iOS','Android'], problems:['leaf spots','disease diagnosis','treatment options','crop damage'],
    offline:'Saved cases available offline', addedAt:'2026-11-30', featured:false,
    site:'leafdoc.example', hq:'Bengaluru, India', since:'2023', support:'help@leafdoc.example',
    previews:['diagnose','report','chat']
  },
  {
    id:'greenspray', name:'GreenSpray Planner', cat:'Pest and disease management', sub:'Spray planning',
    price:120, rating:4.5, reviews:47, seller:'GreenSpray', emoji:'🧴', badge:'', type:'software',
    desc:'Plan sprays around weather, resistance groups and harvest intervals, with a digital spray diary.',
    highlights:['Spray-window forecast','Resistance rotation rules','Harvest interval warnings','Compliance spray diary'],
    pricingModel:'Paid', crops:['Cotton','Maize','Orchards','Vegetables'],
    regions:['Africa','Europe','Global'], languages:['English','Portuguese'],
    platforms:['Web','Android','Windows'], problems:['spray timing','resistance','chemical cost','spray records'],
    offline:'Spray diary offline', addedAt:'2026-06-30', featured:false,
    site:'greenspray.example/planner', hq:'Córdoba, Spain', since:'2017', support:'support@greenspray.example',
    previews:['dashboard','map','report']
  },
  {
    id:'varrate', name:'VarRate Precision', cat:'Precision agriculture', sub:'Variable rate',
    price:45, rating:4.7, reviews:73, seller:'VarRate', emoji:'🛰️', badge:'', type:'software',
    desc:'Turn yield and soil maps into variable-rate fertiliser and seed prescriptions for your controller.',
    highlights:['Yield-zone mapping','Variable-rate prescriptions','ISOBUS export','Application records'],
    pricingModel:'Subscription', crops:['Wheat','Maize','Rice','Soybean'],
    regions:['North America','Europe','South America','Global'], languages:['English','Spanish','Portuguese'],
    platforms:['Web','Windows','API'], problems:['fertiliser waste','uniform application','yield zones','precision ag'],
    offline:'Prescription files offline', addedAt:'2026-09-19', featured:false,
    site:'varrate.example', hq:'Rosario, Argentina', since:'2016', support:'support@varrate.example',
    previews:['map','dashboard','report']
  },
  {
    id:'yieldlab', name:'YieldLab Analytics', cat:'Agricultural data and analytics', sub:'Dashboards',
    price:59, rating:4.5, reviews:88, seller:'YieldLab', emoji:'📊', badge:'', type:'software',
    desc:'Bring yield, cost and weather data together to benchmark fields and find the biggest gaps.',
    highlights:['Field benchmarking','Cost per tonne','Weather-adjusted yields','Shareable season reports'],
    pricingModel:'Subscription', crops:['Wheat','Maize','Rice','Soybean','Cotton'],
    regions:['Global'], languages:['English','Spanish','French'],
    platforms:['Web','API','iOS'], problems:['yield gaps','farm benchmarking','data silos','profitability'],
    offline:'Cached dashboards', addedAt:'2026-11-08', featured:false,
    site:'yieldlab.example', hq:'Chicago, United States', since:'2014', support:'hello@yieldlab.example',
    previews:['dashboard','report','map']
  },
  {
    id:'farmapi', name:'FarmData API', cat:'Agricultural data and analytics', sub:'APIs',
    price:0, rating:4.6, reviews:39, seller:'FarmStack', emoji:'🔌', badge:'New', type:'software',
    desc:'One API for field boundaries, weather, soil and machinery data — with a free developer tier.',
    highlights:['REST and webhook access','Field boundary standard','Sandbox and sample data','Free developer tier'],
    pricingModel:'Freemium', crops:['Any crop'], regions:['Global'], languages:['English'],
    platforms:['API','Web','Windows'], problems:['integration','weather data','farm records sync','data sharing'],
    offline:'Queue and retry built in', addedAt:'2026-12-01', featured:false,
    site:'farmstack.example/api', hq:'Remote-first', since:'2023', support:'developers@farmstack.example',
    previews:['api','dashboard','table']
  }
];

/* Phase 3 discovery metadata. These fields stay separate from the editorial
   copy above so the finder and recommendation engine score real listing
   facts — farming type, livestock, offline capability and suitability — rather
   than inventing suggestions. */
const phase3Meta = {
  rootsense: {
    farming:['Crop farming','Mixed farming','Horticulture'], livestock:[],
    offlineLevel:'full', problemTopics:['water','soil'],
    bestFor:'Field crops and orchards that need continuous soil moisture readings.',
    notFor:'One-off soil checks or farms without a LoRa gateway.'
  },
  dripiq: {
    farming:['Crop farming','Mixed farming','Horticulture'], livestock:[],
    offlineLevel:'partial', problemTopics:['water'],
    bestFor:'Drip-irrigated vegetables, orchards and coffee that need scheduled watering.',
    notFor:'Flood or furrow irrigation without controllable valves.'
  },
  drone: {
    farming:['Crop farming','Horticulture'], livestock:[],
    offlineLevel:'partial', problemTopics:['pests','data','planting'],
    bestFor:'Larger fields that need crop-health maps and fast scouting.',
    notFor:'Small plots, or farms without a licensed drone pilot.'
  },
  ledger: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture'], livestock:['Cattle','Goats & sheep','Poultry','Pigs','Mixed livestock'],
    offlineLevel:'full', problemTopics:['finance','data'],
    bestFor:'Record keeping, input costs and compliance reports across a mixed farm.',
    notFor:'Farmers who only need a simple pocket calculator.'
  },
  forecast: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture','Agroforestry','Aquaculture'],
    livestock:['Cattle','Goats & sheep','Poultry','Mixed livestock'],
    offlineLevel:'partial', problemTopics:['weather','planting','pests'],
    bestFor:'Frost, hail and spray-window decisions on a phone or by SMS.',
    notFor:'Long-range seasonal climate planning — use ClimateRisk Atlas.'
  },
  bee: {
    farming:['Crop farming','Horticulture','Agroforestry'], livestock:['Bees'],
    offlineLevel:'partial', problemTopics:['livestock','pests'],
    bestFor:'Orchards and pollinator-dependent crops with managed hives.',
    notFor:'Grain farms with no pollinators or hives on the property.'
  },
  soilkit: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture','Agroforestry'], livestock:[],
    offlineLevel:'full', problemTopics:['soil'],
    bestFor:'One-off pH and NPK checks before planting or fertiliser decisions.',
    notFor:'Continuous remote monitoring across many fields.'
  },
  solar: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture','Aquaculture'], livestock:[],
    offlineLevel:'partial', problemTopics:['machinery','water'],
    bestFor:'Solar pumps, boreholes and farms facing load shedding.',
    notFor:'Grid-reliable operations with no solar or battery equipment.'
  },
  cropwise: {
    farming:['Crop farming','Mixed farming','Agroforestry'], livestock:[],
    offlineLevel:'partial', problemTopics:['planting','soil'],
    bestFor:'Season planning, planting windows and rotation rules by field.',
    notFor:'Livestock-only farms with no cropping programme.'
  },
  harvestmate: {
    farming:['Crop farming'], livestock:[], offlineLevel:'partial',
    problemTopics:['planting','weather','market'],
    bestFor:'Harvest crews, machinery and drying capacity around a weather window.',
    notFor:'Small gardens harvested by hand.'
  },
  herdwatch: {
    farming:['Livestock','Mixed farming'], livestock:['Cattle','Goats & sheep','Pigs','Mixed livestock'],
    offlineLevel:'full', problemTopics:['livestock','data'],
    bestFor:'Individual animal records, breeding dates and movement permits.',
    notFor:'Beekeeping or flocks managed only as a single batch.'
  },
  pasturbox: {
    farming:['Livestock','Mixed farming'], livestock:['Cattle','Goats & sheep','Grazing & pasture'],
    offlineLevel:'partial', problemTopics:['livestock'],
    bestFor:'Rotational grazing, pasture cover and paddock rest periods.',
    notFor:'Zero-grazing, feedlots or farms without paddocks.'
  },
  aquaflow: {
    farming:['Crop farming','Mixed farming','Horticulture','Aquaculture'], livestock:[],
    offlineLevel:'partial', problemTopics:['water','finance'],
    bestFor:'Boreholes, canals and irrigation blocks that need water accounting.',
    notFor:'Rain-fed farms with no pumped or metered water.'
  },
  climaterisk: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture','Agroforestry','Aquaculture'],
    livestock:['Cattle','Goats & sheep','Poultry','Mixed livestock'],
    offlineLevel:'partial', problemTopics:['weather','planting'],
    bestFor:'Seasonal drought, flood and heat planning by district.',
    notFor:'Field-level daily operational decisions.'
  },
  harvestpay: {
    farming:['Crop farming','Mixed farming','Horticulture'], livestock:[],
    offlineLevel:'partial', problemTopics:['finance','market'],
    bestFor:'Input credit, buyer payment tracking and cash-flow forecasts.',
    notFor:'Farmers without a registered buyer or repayment plan.'
  },
  farmgate: {
    farming:['Crop farming','Mixed farming','Horticulture','Aquaculture'], livestock:[],
    offlineLevel:'partial', problemTopics:['market','finance'],
    bestFor:'Selling produce to verified bulk buyers with transparent grades.',
    notFor:'Farmers looking for agronomic or veterinary advice.'
  },
  agriparts: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture','Agroforestry','Aquaculture'],
    livestock:['Cattle','Goats & sheep','Poultry','Pigs','Mixed livestock'],
    offlineLevel:'partial', problemTopics:['machinery','market'],
    bestFor:'Finding nearby dealers for seed, fertiliser, bearings and parts.',
    notFor:'Selling harvested produce.'
  },
  mechshare: {
    farming:['Crop farming','Mixed farming'], livestock:[],
    offlineLevel:'partial', problemTopics:['machinery','planting'],
    bestFor:'Seasonal tractor, harvester and implement hire from nearby owners.',
    notFor:'Farms that already own a full machinery fleet.'
  },
  tractorlink: {
    farming:['Crop farming','Mixed farming'], livestock:[],
    offlineLevel:'partial', problemTopics:['machinery','data'],
    bestFor:'Mixed machinery fleets tracking hours, fuel and fault codes.',
    notFor:'A single older tractor with no telematics or fleet records.'
  },
  fieldacademy: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture','Agroforestry','Aquaculture'],
    livestock:['Cattle','Goats & sheep','Poultry','Pigs','Bees','Mixed livestock'],
    offlineLevel:'full', problemTopics:['skills'],
    bestFor:'Practical agronomy, livestock and business lessons on a phone.',
    notFor:'People who need a formally accredited qualification.'
  },
  extensionline: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture','Agroforestry','Aquaculture'],
    livestock:['Cattle','Goats & sheep','Poultry','Pigs','Bees','Mixed livestock'],
    offlineLevel:'partial', problemTopics:['skills','pests','livestock'],
    bestFor:'Local extension answers by app or SMS, kept with the field record.',
    notFor:'Emergency outbreaks that need a rapid laboratory diagnosis.'
  },
  pesteye: {
    farming:['Crop farming','Horticulture','Agroforestry'], livestock:[],
    offlineLevel:'full', problemTopics:['pests'],
    bestFor:'Field teams recording scouting, pest thresholds and hotspots.',
    notFor:'A single gardener checking one leaf.'
  },
  leafdoc: {
    farming:['Crop farming','Horticulture','Agroforestry'], livestock:[],
    offlineLevel:'partial', problemTopics:['pests'],
    bestFor:'A quick photo diagnosis of leaf spots, damage and likely causes.',
    notFor:'Regulated pesticide prescriptions or laboratory confirmation.'
  },
  greenspray: {
    farming:['Crop farming','Horticulture'], livestock:[],
    offlineLevel:'full', problemTopics:['pests','weather','finance'],
    bestFor:'Spray windows, resistance rotation and a compliance spray diary.',
    notFor:'Organic farms that do not use chemical sprays.'
  },
  varrate: {
    farming:['Crop farming'], livestock:[], offlineLevel:'partial',
    problemTopics:['soil','data','planting'],
    bestFor:'Variable-rate fertiliser and seed prescriptions for controller-equipped fields.',
    notFor:'Fields managed uniformly without a rate controller.'
  },
  yieldlab: {
    farming:['Crop farming','Mixed farming'], livestock:[],
    offlineLevel:'partial', problemTopics:['data','finance','planting'],
    bestFor:'Benchmarking field yields, costs and profitability across seasons.',
    notFor:'Farms without digital yield or cost records.'
  },
  farmapi: {
    farming:['Crop farming','Livestock','Mixed farming','Horticulture','Agroforestry','Aquaculture'],
    livestock:['Cattle','Goats & sheep','Poultry','Pigs','Bees','Mixed livestock'],
    offlineLevel:'none', problemTopics:['data'],
    bestFor:'Developers connecting field, weather, soil and machinery data.',
    notFor:'Farmers who want an out-of-the-box phone app.'
  }
};

function pricingFor(model, price) {
  const p = Number(price) || 0;
  if (model === 'Free') {
    return {
      model, from:0, note:'Free to use · no card required',
      plans:[{ name:'Community', price:0, period:'free forever', features:['All core features','Unlimited fields','Community support'] }]
    };
  }
  if (model === 'Freemium') {
    return {
      model, from:0, note:'Free plan · paid upgrades',
      plans:[
        { name:'Free', price:0, period:'free forever', features:['Core features','One farm profile','Community support'] },
        { name:'Plus', price:p, period:'per month', features:['Unlimited fields','Advanced reports','Priority support'] }
      ]
    };
  }
  if (model === 'Subscription') {
    return {
      model, from:p, note:'Billed monthly · cancel anytime',
      plans:[
        { name:'Starter', price:p, period:'per month', features:['One farm or fleet','Standard reports','Email support'] },
        { name:'Pro', price:Math.round(p * 2.2), period:'per month', features:['Unlimited users','Advanced reports','Priority support'] }
      ]
    };
  }
  return {
    model:'Paid', from:p, note:'One-off purchase · shipping and setup quoted',
    plans:[
      { name:'Standard', price:p, period:'one-off', features:['Full product access','Provider onboarding','12-month support'] },
      { name:'Pro', price:Math.round(p * 1.8), period:'one-off', features:['Multi-unit setup','Extended warranty','Priority support'] }
    ]
  };
}

function linksFor(site) {
  const base = 'https://' + site;
  return { website:base, download:base + '/download', install:base + '/install', docs:base + '/docs', demo:base + '/demo' };
}

export const products = baseProducts.map((p) => ({
  ...p,
  ...(phase3Meta[p.id] || {}),
  links: p.links || linksFor(p.site),
  pricing: p.pricing || pricingFor(p.pricingModel, p.price)
}));

/* Provider metadata used by the detail page and the owner console. */
const providerOverrides = {
  rootsense:{ provider:'AgroSense', compat:'iOS, Android, Windows · LoRa gateway', offline:'Full offline logging — syncs later', site:'agrosense.example/rootsense' },
  dripiq:{ provider:'IrrigaLab', compat:'iOS, Android · most drip controllers', offline:'Schedules stored on device', site:'irrigalab.example/dripiq' },
  drone:{ provider:'SkyField', compat:'iOS, Android · NDVI ready', offline:'Flight plans offline, maps sync later', site:'skyfield.example/air2' },
  ledger:{ provider:'LedgerLabs', compat:'Web, iOS, Android', offline:'Offline field logging', site:'ledgerlabs.example/cloud' },
  forecast:{ provider:'WeatherRoot', compat:'Web, iOS, Android · SMS alerts', offline:'Cached forecasts for 24 hours', site:'weatherroot.example/hub' },
  bee:{ provider:'PollinateCo', compat:'iOS, Android · Bluetooth', offline:'Local storage, weekly sync', site:'pollinateco.example/monitor' },
  soilkit:{ provider:'AgroSense', compat:'Companion app on iOS and Android', offline:'Readings stored offline', site:'agrosense.example/soillab' },
  solar:{ provider:'SunField', compat:'Web dashboard · iOS, Android', offline:'On-device monitoring', site:'sunfield.example/solarflow' }
};

export const extras = Object.fromEntries(products.map((p) => [p.id, {
  provider: p.seller,
  compat: p.platforms.join(' · '),
  offline: p.offline,
  site: p.site,
  hq: p.hq,
  since: p.since,
  support: p.support,
  ...(providerOverrides[p.id] || {})
}]));

export const categories = [
  { name:'Crop management', emoji:'🌾', count:2, subcategories:['Planting and seeding','Crop protection','Harvest planning','Yield monitoring'] },
  { name:'Livestock management', emoji:'🐄', count:3, subcategories:['Herd tracking','Animal health','Grazing','Poultry'] },
  { name:'Soil health and testing', emoji:'🧪', count:2, subcategories:['Soil sensors','Lab testing','Nutrient planning'] },
  { name:'Irrigation and water management', emoji:'💧', count:3, subcategories:['Controllers','Moisture sensing','Water accounting','Pumps and power'] },
  { name:'Weather and climate', emoji:'🌦️', count:2, subcategories:['Forecasts','Frost alerts','Climate risk'] },
  { name:'Farm financial management', emoji:'💰', count:2, subcategories:['Bookkeeping','Credit and payments','Insurance','Payroll'] },
  { name:'Agricultural marketplaces', emoji:'🛒', count:2, subcategories:['Produce trading','Inputs and parts','Livestock sales'] },
  { name:'Farm machinery and mechanisation', emoji:'🚜', count:2, subcategories:['Telematics','Machinery sharing','Maintenance','Precision implements'] },
  { name:'Agricultural education', emoji:'🎓', count:2, subcategories:['Courses','Extension','Advisory'] },
  { name:'Pest and disease management', emoji:'🐛', count:3, subcategories:['Scouting','Diagnostics','Spray planning'] },
  { name:'Precision agriculture', emoji:'🛰️', count:2, subcategories:['Remote sensing','Variable rate','Guidance'] },
  { name:'Agricultural data and analytics', emoji:'📊', count:2, subcategories:['Farm records','Dashboards','APIs'] }
];

export const chartData = {
  week:{ labels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], values:[45,62,38,71,55,84,40], subtitle:'Last 7 days · all fields' },
  month:{ labels:['W1','W2','W3','W4'], values:[39,51,68,57], subtitle:'Last 30 days · all fields' },
  year:{ labels:['Jan','Mar','May','Jul','Sep','Nov'], values:[33,42,58,72,64,48], subtitle:'Last 12 months · all fields' }
};

export const initialSensors = {
  f1:{ name:'Field 01 · North Plot', crop:'Wheat', device:'RootSense 01', moisture:41, temp:20.8, battery:86, signal:-67, status:'Online' },
  f2:{ name:'Field 02 · Berries', crop:'Strawberry', device:'RootSense 02', moisture:47, temp:22.1, battery:74, signal:-71, status:'Online' },
  f3:{ name:'Field 03 · East Block', crop:'Maize', device:'RootSense 03', moisture:32, temp:23.4, battery:61, signal:-79, status:'Online · low moisture' },
  f4:{ name:'Field 04 · South Plot', crop:'Potato', device:'RootSense 04', moisture:null, temp:null, battery:12, signal:null, status:'Offline since 3 days ago' }
};

/* Back-office data — connected to the buyer marketplace through local state. */
export const initialPlacements = {
  recommended:['rootsense','cropwise','forecast','farmgate'],
  trending:['farmgate','cropwise','forecast','drone'],
  bestSellers:['rootsense','ledger','cropwise','dripiq','forecast','farmgate'],
  newArrivals:['farmapi','leafdoc','harvestmate','pasturbox']
};

export const initialProductStats = {
  rootsense:{ views:3842, saves:612, carts:228, orders:44 },
  dripiq:{ views:2246, saves:301, carts:151, orders:31 },
  drone:{ views:1986, saves:274, carts:62, orders:18 },
  ledger:{ views:4210, saves:608, carts:286, orders:92 },
  forecast:{ views:3104, saves:389, carts:177, orders:36 },
  bee:{ views:1252, saves:188, carts:41, orders:12 },
  soilkit:{ views:1231, saves:162, carts:68, orders:21 },
  solar:{ views:1414, saves:181, carts:59, orders:16 },
  cropwise:{ views:2980, saves:421, carts:192, orders:57 },
  harvestmate:{ views:742, saves:104, carts:38, orders:9 },
  herdwatch:{ views:1810, saves:248, carts:96, orders:28 },
  pasturbox:{ views:620, saves:91, carts:22, orders:7 },
  aquaflow:{ views:804, saves:113, carts:44, orders:11 },
  climaterisk:{ views:2260, saves:205, carts:0, orders:0 },
  harvestpay:{ views:1360, saves:176, carts:63, orders:18 },
  farmgate:{ views:5120, saves:502, carts:31, orders:0 },
  agriparts:{ views:1180, saves:86, carts:14, orders:0 },
  mechshare:{ views:1490, saves:214, carts:74, orders:23 },
  tractorlink:{ views:970, saves:142, carts:39, orders:12 },
  fieldacademy:{ views:2030, saves:318, carts:149, orders:49 },
  extensionline:{ views:1740, saves:164, carts:0, orders:0 },
  pesteye:{ views:1420, saves:209, carts:71, orders:24 },
  leafdoc:{ views:2680, saves:331, carts:88, orders:27 },
  greenspray:{ views:690, saves:84, carts:29, orders:8 },
  varrate:{ views:880, saves:126, carts:34, orders:10 },
  yieldlab:{ views:1150, saves:158, carts:48, orders:15 },
  farmapi:{ views:1960, saves:144, carts:12, orders:4 }
};

export const initialOrders = [
  { id:'CH-2048', buyer:'Maria K.', items:['rootsense'], total:249, status:'Paid', date:'2026-11-28', payout:'Cleared' },
  { id:'CH-2047', buyer:'Jordan Diaz', items:['ledger'], total:29, status:'Fulfilled', date:'2026-11-27', payout:'Cleared' },
  { id:'CH-2046', buyer:'Nico P.', items:['dripiq'], total:245, status:'Paid', date:'2026-11-26', payout:'Pending' },
  { id:'CH-2045', buyer:'Anja S.', items:['drone'], total:1120, status:'Fulfilled', date:'2026-11-24', payout:'Cleared' },
  { id:'CH-2044', buyer:'Jordan Diaz', items:['dripiq'], total:245, status:'Fulfilled', date:'2026-11-21', payout:'Cleared' }
];

export const initialReviews = [
  { id:'rev1', productId:'rootsense', author:'Maria K.', rating:5, text:'Installed in ten minutes — the alerts saved my strawberry crop.', status:'approved', date:'2026-11-20' },
  { id:'rev2', productId:'rootsense', author:'David M.', rating:4, text:'Good data and a solid app. A longer battery would make it perfect.', status:'approved', date:'2026-11-18' },
  { id:'rev3', productId:'dripiq', author:'Nico P.', rating:4, text:'Scheduling is reliable, but setup needs clear valve labels.', status:'pending', date:'2026-11-29' },
  { id:'rev4', productId:'ledger', author:'Anja S.', rating:5, text:'Compliance reports save our cooperative days of paperwork.', status:'approved', date:'2026-11-16' },
  { id:'rev5', productId:'cropwise', author:'Thandi M.', rating:5, text:'The planting calendar finally matches what the rains actually do here.', status:'approved', date:'2026-11-24' },
  { id:'rev6', productId:'farmgate', author:'Kwame A.', rating:4, text:'Found a bulk maize buyer two districts away. Grading still needs work.', status:'approved', date:'2026-11-22' },
  { id:'rev7', productId:'herdwatch', author:'Lerato P.', rating:5, text:'The withdrawal alerts stopped a milk sale going out too early.', status:'approved', date:'2026-11-19' },
  { id:'rev8', productId:'leafdoc', author:'Sanjay R.', rating:4, text:'Correctly spotted blight from a photo, though it wanted better light.', status:'pending', date:'2026-12-01' }
];

export const initialProviders = [
  { name:'AgroSense', contact:'sales@agrosense.example', status:'Verified', joined:'2025-03-11' },
  { name:'IrrigaLab', contact:'hello@irrigalab.example', status:'Verified', joined:'2025-06-02' },
  { name:'SkyField', contact:'support@skyfield.example', status:'Verified', joined:'2025-09-18' },
  { name:'LedgerLabs', contact:'team@ledgerlabs.example', status:'Verified', joined:'2025-01-27' },
  { name:'WeatherRoot', contact:'info@weatherroot.example', status:'Verified', joined:'2026-02-04' },
  { name:'PollinateCo', contact:'hello@pollinateco.example', status:'Review', joined:'2026-10-12' },
  { name:'SunField', contact:'sales@sunfield.example', status:'Verified', joined:'2026-04-19' },
  { name:'FieldNote Labs', contact:'hello@fieldnote.example', status:'Verified', joined:'2026-01-15' },
  { name:'HarvestWorks', contact:'support@harvestworks.example', status:'Verified', joined:'2026-03-08' },
  { name:'HerdWatch Africa', contact:'help@herdwatch.example', status:'Verified', joined:'2025-11-21' },
  { name:'PastureBox', contact:'team@pasturebox.example', status:'Verified', joined:'2026-05-30' },
  { name:'AquaFlow Systems', contact:'support@aquaflow.example', status:'Verified', joined:'2025-08-14' },
  { name:'ClimateRisks', contact:'info@climaterisks.example', status:'Verified', joined:'2026-02-19' },
  { name:'HarvestPay', contact:'support@harvestpay.example', status:'Review', joined:'2026-10-02' },
  { name:'FarmGate', contact:'trade@farmgate.example', status:'Verified', joined:'2025-04-06' },
  { name:'AgriParts Network', contact:'help@agriparts.example', status:'Verified', joined:'2025-12-12' },
  { name:'MechShare', contact:'bookings@mechshare.example', status:'Verified', joined:'2026-06-24' },
  { name:'TractorLink', contact:'support@tractorlink.example', status:'Verified', joined:'2025-02-17' },
  { name:'Field Academy', contact:'learn@fieldacademy.example', status:'Verified', joined:'2025-10-09' },
  { name:'Extension Line', contact:'ask@extensionline.example', status:'Verified', joined:'2026-07-01' },
  { name:'PestEye', contact:'support@pesteye.example', status:'Verified', joined:'2026-03-28' },
  { name:'LeafDoc', contact:'help@leafdoc.example', status:'Review', joined:'2026-11-11' },
  { name:'GreenSpray', contact:'support@greenspray.example', status:'Verified', joined:'2025-07-05' },
  { name:'VarRate', contact:'support@varrate.example', status:'Verified', joined:'2025-05-26' },
  { name:'YieldLab', contact:'hello@yieldlab.example', status:'Verified', joined:'2024-12-03' },
  { name:'FarmStack', contact:'developers@farmstack.example', status:'Verified', joined:'2026-11-20' }
];

export const initialMarketConfig = {
  publication:'The Agricultural Chronicle',
  tagline:'Good tools. Honest work.',
  blurb:'Soil probes, irrigation, market prices, machinery and farm software — vetted tools for every part of the season, reviewed by people who know the land.',
  support:'market@chronicle.example',
  commission:12,
  autoApprove:false
};

export const initialPreferences = {
  profile:{
    name:'Jordan Diaz',
    email:'jordan@greenfields.example',
    phone:'+27 82 555 0142',
    farm:'Greenfields Estate',
    location:'Free State, South Africa',
    bio:'Crop farmer using Chronicle to compare field tools and keep farm records in one place.',
    avatarColor:'#526B3D'
  },
  currency:'USD',
  units:'metric',
  defaultCategory:'All',
  priceDrops:true,
  newListings:true,
  providerUpdates:false,
  orderEmails:true
};

export const initialSellerProfile = {
  name:'AgroSense',
  contact:'sales@agrosense.example',
  payout:'agrosense-payouts.example',
  reply:'Within 1 day'
};
