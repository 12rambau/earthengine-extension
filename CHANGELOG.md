# Changelog

## [0.17.0](https://github.com/12rambau/earthengine-extension/compare/v0.16.1...v0.17.0) (2026-12-01)

### Features

- enhance scale pointer functionality in MapScale component ([b8af4ea](https://github.com/12rambau/earthengine-extension/commit/b8af4ead8d7bb5557ab71ef893888416d9a9ac00))

### Bug Fixes

- **assets:** enhance folder creation logic to support image collections ([b13bf0f](https://github.com/12rambau/earthengine-extension/commit/b13bf0f19d8c5f9e054f80de901b322924832e60))
- **assets:** improve progress reporting for bulk asset operations ([9d553af](https://github.com/12rambau/earthengine-extension/commit/9d553afff1fad1245c56048abcdbed9cf029141e))
- **assets:** show bulk delete progress ([008b983](https://github.com/12rambau/earthengine-extension/commit/008b9831243e6356ff8b0d4b91147afc32592889))
- **assets:** update authentication token handling for asset deletion and transfer operations ([71458c8](https://github.com/12rambau/earthengine-extension/commit/71458c8f127058871ce588a037ed089c44db0b51))
- layerIndices assignment to ensure proper array handling ([f2a0add](https://github.com/12rambau/earthengine-extension/commit/f2a0add106fd64bca13f539dc95c1582659ad586))
- split the package.json into multiple parts ([8e36ce5](https://github.com/12rambau/earthengine-extension/commit/8e36ce58a9ad38503cb893be1839eb19eef1cb96))

## [Unreleased]

### Maintenance

- Maintain extension declarations in modular JSON sources, with manifest generation and checks for development builds and publishing.

## [0.16.1](https://github.com/12rambau/earthengine-extension/compare/v0.16.0...v0.16.1) (2026-11-30)

## [0.16.0](https://github.com/12rambau/earthengine-extension/compare/v0.15.0...v0.16.0) (2026-11-30)

### Features

- add copy snippet functionality and update map action for datasets ([44e4901](https://github.com/12rambau/earthengine-extension/commit/44e49010e8c44aed839f20d14ddc32f59a28fe0a))
- add reload controls to asset previews ([0096afc](https://github.com/12rambau/earthengine-extension/commit/0096afc10cfd18cb8314f9b86675427124542465))
- add reverse color palette option for continuous, categorical, and interval palettes ([381750b](https://github.com/12rambau/earthengine-extension/commit/381750bd13bdd339b88dacc222ee24b029f70a5c))
- add tag column to asset table and include description in asset data ([829ce2c](https://github.com/12rambau/earthengine-extension/commit/829ce2c11c00600c1019108131904408836fbaec))
- show missing-description quality tag in asset previews ([3074468](https://github.com/12rambau/earthengine-extension/commit/3074468314c8d770df890f78a0f9218b9a179229))

### Bug Fixes

- add 'Public' quality tag to asset view and update AssetQualityTags component ([f0f37bd](https://github.com/12rambau/earthengine-extension/commit/f0f37bd3607e118f1054ae8b932eb43270e6f9b6))
- correct asset ID formatting for Earth Engine projects ([e95228d](https://github.com/12rambau/earthengine-extension/commit/e95228d9ff4f79ae48125ea1b10105d7afc1c637))
- correct formatting of 'View on Map' command description ([047c418](https://github.com/12rambau/earthengine-extension/commit/047c418a8e1cf6b0910a5f2d84a07801e1fb46a8))
- filter all visible asset quality tags ([b239c91](https://github.com/12rambau/earthengine-extension/commit/b239c91f40983b2bbcc2559ac2e0dba0c442a693))
- simplify the icons so it works in github ([acfb1e2](https://github.com/12rambau/earthengine-extension/commit/acfb1e2de1506e0a9c576c7992e551e0b3de6275))
- stream asset pages before metadata enrichment ([3f124fc](https://github.com/12rambau/earthengine-extension/commit/3f124fcddc9ba23b5de1cc2b76e6d71497f57846))
- update asset ID format for viewing datasets on map ([aa9b002](https://github.com/12rambau/earthengine-extension/commit/aa9b00246a3a0938595f01a2e8709e05bcf0b8bd))
- update format ([c3e1444](https://github.com/12rambau/earthengine-extension/commit/c3e144429adf1cd62f548c03fb21a4ec2c595e0d))

## [0.15.0](https://github.com/12rambau/earthengine-extension/compare/v0.14.1...v0.15.0) (2026-11-16)

### Features

- add file generation script and corresponding npm command ([61f4c2e](https://github.com/12rambau/earthengine-extension/commit/61f4c2e9079f36884d12f3bd1e5a16c1866ff266))
- implement ZIP extraction functionality and add extract-zip dependency ([0cfb863](https://github.com/12rambau/earthengine-extension/commit/0cfb8639498abe637df22699dfba6f578b40bf3d))

### Bug Fixes

- update release workflow to support OIDC for publishing ([4f9c94b](https://github.com/12rambau/earthengine-extension/commit/4f9c94b5f3dd625b4fdd58ed48cd68c7bfc8979b))

## [0.14.1](https://github.com/12rambau/earthengine-extension/compare/v0.14.0...v0.14.1) (2026-11-16)

## [0.14.0](https://github.com/12rambau/earthengine-extension/compare/v0.13.2...v0.14.0) (2026-11-16)

### Features

- add beta indicator to map controls and buttons ([1db8662](https://github.com/12rambau/earthengine-extension/commit/1db86629478d43834b8eba6dbe30901cb9bb8b8d))
- add larger table page sizes ([6e8bfa9](https://github.com/12rambau/earthengine-extension/commit/6e8bfa909927732645a7cf3825544e5014e72fcc))
- **attribution:** add dynamic attribution footer to status bar with improved styling ([9e28ce7](https://github.com/12rambau/earthengine-extension/commit/9e28ce77cbb732fa3bf7d93e83f202fda737d6ed))
- **layer-control:** implement drag-and-drop reordering for map layers ([71b2cb7](https://github.com/12rambau/earthengine-extension/commit/71b2cb705920af0116957b20066bc3692e55d072))
- **layout:** add map layout configuration dialog and controls ([084d180](https://github.com/12rambau/earthengine-extension/commit/084d180da7ba7056adfb08b73bb55e2aea8b2450))
- **map-interaction:** implement grid hover functionality with ghost markers ([483ac50](https://github.com/12rambau/earthengine-extension/commit/483ac503a77030c2ec92fe91db1526355770c604))
- **map-layout:** add support for grid and stack modes in map layout ([74381d3](https://github.com/12rambau/earthengine-extension/commit/74381d3a347b3db0bcc48da3e35bde9446f380c9))
- **map-layout:** enhance map controls with improved layout and icons for display modes ([24c9e69](https://github.com/12rambau/earthengine-extension/commit/24c9e69ebe894b7749f136b9690c8c864176a565))
- **map-scale:** increase z-index for scale tooltip to improve visibility ([f9c7762](https://github.com/12rambau/earthengine-extension/commit/f9c7762f434c7288f556c254c65eda1f6fa98a83))
- **map-scale:** refactor MapScale to support multiple map panes and update event handling ([6be58df](https://github.com/12rambau/earthengine-extension/commit/6be58dfa60bc8643f5ef98a3269bd5024c89e340))
- **map-split:** enhance map resizing with visibility indicators and improved styles ([f44bb60](https://github.com/12rambau/earthengine-extension/commit/f44bb600cc2f3915edb1d4273c573c560e46dc16))
- **map:** add mapId support for layer management and improve error handling ([913b961](https://github.com/12rambau/earthengine-extension/commit/913b9612e57473347bc73aa467684823868736a8))
- **map:** enhance map interaction and geometry management with improved state handling ([f22aa5f](https://github.com/12rambau/earthengine-extension/commit/f22aa5f453dec9aac312db24083176f0748f9c8e))

### Bug Fixes

- clear selected visualization preset on edit actions ([c80732a](https://github.com/12rambau/earthengine-extension/commit/c80732a32849d3b748a0726f04d8e13438ce849a))
- enhance paste functionality in markdown editor ([7e12051](https://github.com/12rambau/earthengine-extension/commit/7e1205186f8a1cc9f1267c9574ab6dc299368cf0))
- make preview datepicker opaque ([e8631c2](https://github.com/12rambau/earthengine-extension/commit/e8631c25e19930ff85a04403d0fad78636cac1de))
- **map:** fall back for broken image presets ([1fe8024](https://github.com/12rambau/earthengine-extension/commit/1fe80247220ad7a93b6724ed4d2c7015a050110d))
- start splitting the maps ([9e2e220](https://github.com/12rambau/earthengine-extension/commit/9e2e22088f0d8a26fbcb58d89f0660aed3abd859))
- update image handling in MapLayerManager to support mosaics ([2abbed5](https://github.com/12rambau/earthengine-extension/commit/2abbed50b0a6ca99787fed4e2fd0e2f2da96ca06))

## [0.13.2](https://github.com/12rambau/earthengine-extension/compare/v0.13.1...v0.13.2) (2026-10-26)

### Bug Fixes

- improve error manager from python side ([1531156](https://github.com/12rambau/earthengine-extension/commit/15311562f3496cc3b5ae9bb4d871ce0fad484954))
- tests add test to the python lib ([db4e10c](https://github.com/12rambau/earthengine-extension/commit/db4e10cd9f6b8cef35493463b140483a51010910))
- update README file format and content ([118080c](https://github.com/12rambau/earthengine-extension/commit/118080c24069fe074b7469b0217e2780b853ebab))

## [0.13.1](https://github.com/12rambau/earthengine-extension/compare/v0.13.0...v0.13.1) (2026-10-22)

## [0.13.0](https://github.com/12rambau/earthengine-extension/compare/v0.12.0...v0.13.0) (2026-10-22)

### Features

- add asset metadata, properties, sharing, and preview components ([7bfef77](https://github.com/12rambau/earthengine-extension/commit/7bfef7722a39ab76ed8fed854d0810e37540a139))
- add PreviewTable component and refactor existing tables for consistency ([f20c0b0](https://github.com/12rambau/earthengine-extension/commit/f20c0b01491fbf5d278d9c056c93fde561dc73f8))
- enhance feature collection support in map editor ([39d92f3](https://github.com/12rambau/earthengine-extension/commit/39d92f3628ed731e40ea1ad487e541ca44a2ca34))
- implement image collection creation with enhanced metadata support ([ebf649e](https://github.com/12rambau/earthengine-extension/commit/ebf649e6ca8284f73e6c0dd3ace0bdce6dbac00c))
- move files where they are effectively used ([dcfd816](https://github.com/12rambau/earthengine-extension/commit/dcfd816945d2f4608710a9ed24c6a3d23c321230))
- refactor task panel components for improved organization and readability ([1189e58](https://github.com/12rambau/earthengine-extension/commit/1189e5837661b06068dde3a889b9e8691ab38f8e))
- **ui:** add shared accessible toggle switch ([ca53ed3](https://github.com/12rambau/earthengine-extension/commit/ca53ed355e6b9eedc15a2065d45d52a6e7b076e2))
- **ui:** migrate ToggleSwitch to components directory and update imports ([45cac90](https://github.com/12rambau/earthengine-extension/commit/45cac906825b65616c53e08481df2af425d120a0))
- update buildSquareGrid function to use Mercator projection for improved thumbnail generation ([9b6a0ed](https://github.com/12rambau/earthengine-extension/commit/9b6a0ed2cc4d8cdcb4524c3dcc178cf984422b5d))

### Bug Fixes

- add night light demo ([9c3a0b2](https://github.com/12rambau/earthengine-extension/commit/9c3a0b28c4c778122e7d48d9da49633c4eff9643))
- align vscee and typescript expectation on viz params ([aadcfe6](https://github.com/12rambau/earthengine-extension/commit/aadcfe61f209572f4a1bd7064a2da13a829dfbd6))
- drop incomplete preview properties on save ([552f51c](https://github.com/12rambau/earthengine-extension/commit/552f51c17ddc556d63932cda9e1cee3e92e50b4f))
- improve model support in previews ([5a83be7](https://github.com/12rambau/earthengine-extension/commit/5a83be7c7aa231caefb173669ad3bbae51198522))
- improve range management ([e0bb003](https://github.com/12rambau/earthengine-extension/commit/e0bb003e80e1402f178843f41a50bf09ded70005))
- remove dummy script content ([c68c8a2](https://github.com/12rambau/earthengine-extension/commit/c68c8a23c710b79a03f66ea8da84aa5e8cce7b7e))
- set featurePreview viz parameters ([92f1e07](https://github.com/12rambau/earthengine-extension/commit/92f1e0775c6a27c35fcee6b14f7a52627e52a491))
- type FeatureCollection size evaluation ([37af739](https://github.com/12rambau/earthengine-extension/commit/37af7394d114108b3e0c49958342780b811d7ca1))

## [0.12.0](https://github.com/12rambau/earthengine-extension/compare/v0.11.1...v0.12.0) (2026-10-14)

### Features

- add temporary Python script creation and management for Earth Engine commands ([864d363](https://github.com/12rambau/earthengine-extension/commit/864d3630e345de1cf37119ec878e2e54d52ad76c))
- enhance temporary script management and cleanup in ProfilesSection ([52a6050](https://github.com/12rambau/earthengine-extension/commit/52a6050732627f5822f45a859db9b0689b7f950f))
- improve geometry management ([7bbc84f](https://github.com/12rambau/earthengine-extension/commit/7bbc84f9655ac94b10ea5a194022a3ae05824d30))
- **map:** allow reordering map layers with arrow controls ([e72ec86](https://github.com/12rambau/earthengine-extension/commit/e72ec86b58f752500a18dff98df0420f44de1958))
- support bulk asset actions in manager ([baacffd](https://github.com/12rambau/earthengine-extension/commit/baacffd6aa1a57069cb05e1360ef28a6310b24a9))

### Bug Fixes

- reverse selection logic of the tasks ([2f19f78](https://github.com/12rambau/earthengine-extension/commit/2f19f78cc9caf6662c9198220ff7e8c8b4fce993))
- sanitize multi-select ([7a4603d](https://github.com/12rambau/earthengine-extension/commit/7a4603d666e718adf99fd51c4f3cd9f082ed5af1))
- sharing serialization for structured cloning in asset preview and metadata editor ([b06cf2b](https://github.com/12rambau/earthengine-extension/commit/b06cf2b382096968e7dfa379189bea05a44631f7))

## [0.11.1](https://github.com/12rambau/earthengine-extension/compare/v0.11.0...v0.11.1) (2026-10-13)

### Bug Fixes

- improve output files for publication ([461b552](https://github.com/12rambau/earthengine-extension/commit/461b5526345db601fb2036db4a75000f159923ea))

## [0.11.0](https://github.com/12rambau/earthengine-extension/compare/v0.10.1...v0.11.0) (2026-10-13)

### Features

- add a datepicker ([e7829eb](https://github.com/12rambau/earthengine-extension/commit/e7829eb8da046da7ecd95e7175334bfa2e69762f))
- add GDAL support for vector file ingestion and conversion to Shapefile ([3376374](https://github.com/12rambau/earthengine-extension/commit/3376374f3d2c6a1d267dbb00feb64697176e676d))
- add raster to COG conversion and update asset upload logic ([dbef789](https://github.com/12rambau/earthengine-extension/commit/dbef789fbc61b9c448b0f1cece8c4a7df1bbdcb6))
- add support for discrete interval palettes in Map.addLayer ([3d826ca](https://github.com/12rambau/earthengine-extension/commit/3d826cafd0c8e95e5e21a7a3b3bb98e7bcb26731))
- add timeout support to httpRequestRaw function ([fc17438](https://github.com/12rambau/earthengine-extension/commit/fc17438766dfe7b4b92c218285c6d3cd6d962c9c))
- enhance authentication service with token management and error handling ([18cdc8a](https://github.com/12rambau/earthengine-extension/commit/18cdc8a962bdfa685ea5b92c2291af73b06e142d))
- enhance thumbnail generation with band statistics for improved visualization ([3a6b680](https://github.com/12rambau/earthengine-extension/commit/3a6b68006983acbb83cf0307d18de62a40a7113e))
- implement enhanced thumbnail generation with preset visualizations and fallback handling ([744ed4b](https://github.com/12rambau/earthengine-extension/commit/744ed4b01f8f8ffb8a61ff0e55cdb49dffb0ce93))
- implement zoomed region calculation for thumbnails in image and collection previews ([34d4df4](https://github.com/12rambau/earthengine-extension/commit/34d4df441108c9846c5f65eab50ed0e90115125f))
- optimize thumbnail URL generation by refining region calculation and scaling ([d257ea0](https://github.com/12rambau/earthengine-extension/commit/d257ea0044fee773ffee58c9de66470d3ebea541))
- refactor asset metadata handling and improve properties editing ([2f1235a](https://github.com/12rambau/earthengine-extension/commit/2f1235a2ec54ef44855b6953822f924d1a0bc56c))
- update visualization command to demo and enhance documentation ([ec33e63](https://github.com/12rambau/earthengine-extension/commit/ec33e6351b9518ff5de2c5aa741bf164a7ef751e))

### Bug Fixes

- display coordinates in longitude, latitude format in status bar ([7bee757](https://github.com/12rambau/earthengine-extension/commit/7bee7578edfff8e292f045857bebdca898f7e1fd))
- improve error handling in shapefile conversion and source file resolution ([7424cd2](https://github.com/12rambau/earthengine-extension/commit/7424cd2d51f62fad365aa3e46d186040b232fb4a))
- **layer-manager:** adjust width and max-width for better layer name display ([c054fa6](https://github.com/12rambau/earthengine-extension/commit/c054fa6d91c240daa94fd200c70a90b77501adc0))
- make preview property headers opaque ([dfe646f](https://github.com/12rambau/earthengine-extension/commit/dfe646f14f2908dece7660d3c0e4e253905dd2a4))
- **map:** add outer ring to slider thumb ([fb96593](https://github.com/12rambau/earthengine-extension/commit/fb96593ec46bd4a73a78ccc81ce56b10cf87c666))
- **map:** match inspector close button to layer manager ([e0e417c](https://github.com/12rambau/earthengine-extension/commit/e0e417c6887b204a498f081402dab1ca16c94b6d))
- **map:** widen layer name display ([dbaae8e](https://github.com/12rambau/earthengine-extension/commit/dbaae8e2f96290d2f2e5cb23233abe416598ba55))
- remove header transparency for properties panels in previews ([c5b54e6](https://github.com/12rambau/earthengine-extension/commit/c5b54e6010a0195df856b2b6a2040fabc6be7925))
- remove nighttime lights test command and related documentation ([56479d7](https://github.com/12rambau/earthengine-extension/commit/56479d70f64acae6a3240e53b239001c3678e3d1))
- **tasks:** ignore epoch task start times ([cf7d644](https://github.com/12rambau/earthengine-extension/commit/cf7d644d4143830e04f3a64ae54c703514af9315))
- update DatePicker usage in NewAssetDialog and improve keyboard event handling ([0ebf099](https://github.com/12rambau/earthengine-extension/commit/0ebf09980e7a4f9178a9adce4291603229f3acd0))
- update example in README to use Near Infrared band with new breaks ([4652f66](https://github.com/12rambau/earthengine-extension/commit/4652f6633be06e7c8987d300cb5869274f2cccf1))

## [0.10.1](https://github.com/12rambau/earthengine-extension/compare/v0.10.0...v0.10.1) (2026-10-08)

### Bug Fixes

- add transition effect to visualization close button and include codicons CSS ([4560d89](https://github.com/12rambau/earthengine-extension/commit/4560d8905d4bf3e317dc95183b85b656a25dbc1f))
- adjust hex field size ([a783432](https://github.com/12rambau/earthengine-extension/commit/a783432ccf27c49689fb49aca823064bc07f1f05))
- center refresh icons ([7fe5b9a](https://github.com/12rambau/earthengine-extension/commit/7fe5b9ab3e6d2542203de98829ab91849d078290))
- make interval bins equal width ([bfdd63a](https://github.com/12rambau/earthengine-extension/commit/bfdd63a8049416089eedbec1ec6bf9621478a29b))
- **preview:** restore markdown list indentation ([5669ef9](https://github.com/12rambau/earthengine-extension/commit/5669ef96cb387b42146ba33b9e73e5e00c2bfc2f))
- report full image collection size ([a91bd83](https://github.com/12rambau/earthengine-extension/commit/a91bd83fa7dbb446c3d456f6c04b623b0a903364))
- simplify button titles in visualization editor ([9050b0b](https://github.com/12rambau/earthengine-extension/commit/9050b0bd859023e8d8089b8897a3b29ac16c46d4))
- use standard visualization close buttons ([521fdf2](https://github.com/12rambau/earthengine-extension/commit/521fdf28d439d892eaaa315049fe16794792a5ab))

## [0.10.0](https://github.com/12rambau/earthengine-extension/compare/v0.9.0...v0.10.0) (2026-10-08)

### Features

- add ai tooling for the AI agent to use harmless actions of the extension ([dfa972c](https://github.com/12rambau/earthengine-extension/commit/dfa972cc192df5b3082bae990412d5f638f9ca3d))
- add AI tools for managing Earth Engine map layers and views ([7e012e9](https://github.com/12rambau/earthengine-extension/commit/7e012e9b64e5746a82a497c78bc222ef86c82b96))
- add an Earth engine python skill ([2e2b3f1](https://github.com/12rambau/earthengine-extension/commit/2e2b3f18b5057e7d4d7afb7ea08b2dacb3c2247f))
- add exceptions to the earthengine api skill ([750806d](https://github.com/12rambau/earthengine-extension/commit/750806de2f8faa7306545d4d16dd3931ad998f3e))
- add tools for managing Earth Engine assets (copy, move, delete) ([98b3a12](https://github.com/12rambau/earthengine-extension/commit/98b3a12bf2252f938260a9ceb4c0b07b2989b7fc))
- add tools to list and cancel Earth Engine tasks ([1bd332e](https://github.com/12rambau/earthengine-extension/commit/1bd332e0dc0af643d3425d72404e187e5e498276))
- enrich python skill ([519fc9e](https://github.com/12rambau/earthengine-extension/commit/519fc9e816371cb338d2cfc321e80738aa3b5d0e))
- improve ai task management ([d44df4d](https://github.com/12rambau/earthengine-extension/commit/d44df4dc1b3a39406a0da15913b629d9efb915e7))

## [0.9.0](https://github.com/12rambau/earthengine-extension/compare/v0.8.0...v0.9.0) (2026-10-07)

### Features

- add cleanup logic for failed uploads and improve bucket selection prompt ([1312ff2](https://github.com/12rambau/earthengine-extension/commit/1312ff22bcc78a74a819d1466f7172f0a4fe363d))
- add preset visualization parameters and examples to interactive map documentation ([b3c2183](https://github.com/12rambau/earthengine-extension/commit/b3c2183db20df5cb5997b16caeaca7d731f43d6b))
- add support for interval scales ([a29cb05](https://github.com/12rambau/earthengine-extension/commit/a29cb05567e25e884b5f255c255f3075c7bae599))
- add the capacity to load featurecollections and image ([8cd0255](https://github.com/12rambau/earthengine-extension/commit/8cd0255ed1d5735cb6dae459261e377d6ebd9757))
- ajouter examples for viz parameters ([1c32724](https://github.com/12rambau/earthengine-extension/commit/1c32724fe8534cd987e6cf6489d274ceaca49544))

### Bug Fixes

- add python to the container ([6ccc4b8](https://github.com/12rambau/earthengine-extension/commit/6ccc4b8d3dd2b026b6e20020d9ba4d604af0871f))
- drop the temp files ([b5e0459](https://github.com/12rambau/earthengine-extension/commit/b5e04593a852a0cfdbad4e35c7ab9360b6df6d3e))
- removed ignored files ([db5be15](https://github.com/12rambau/earthengine-extension/commit/db5be15528b406b4765f2a3f12e0a0cc98c93e8d))
- typos ([c56e386](https://github.com/12rambau/earthengine-extension/commit/c56e386557bd28bf0cb96f1a3b70727f7d71c371))
- use compact trash buttons in palette legends ([73a70be](https://github.com/12rambau/earthengine-extension/commit/73a70be55fd5545c8ea768c545eaaf5ec96da63a))

## [0.8.0](https://github.com/12rambau/earthengine-extension/compare/v0.7.0...v0.8.0) (2026-10-02)

### Features

- add a custom color picker ([ed16342](https://github.com/12rambau/earthengine-extension/commit/ed163428e244f7acdcf9f45d3ea29e979e9a0b88))
- add detailed styles for planLight and planDark map types ([9a1d3da](https://github.com/12rambau/earthengine-extension/commit/9a1d3da83260a3e914f7127d1236042b84c2d9bc))
- add hex color input functionality for continuous color palettes ([2960b3f](https://github.com/12rambau/earthengine-extension/commit/2960b3f639fa98085f2d5fa61159ef3f1e73f687))
- add hex ntry to the classified menu ([9ee9851](https://github.com/12rambau/earthengine-extension/commit/9ee985185acd84f7b8a66003f763d90c393e8383))
- add MapLayerControl component for layer management ([e4f1ed7](https://github.com/12rambau/earthengine-extension/commit/e4f1ed7d1dac97ef0f2e2eddbeb23db443f91fcc))
- add viewport tracking functionality for popups and menus ([9d690fe](https://github.com/12rambau/earthengine-extension/commit/9d690fef00a6e72824c89b0d3361cb6ff895d2d4))
- create a dedicated mapbutton ([d29a648](https://github.com/12rambau/earthengine-extension/commit/d29a648140a0cdb5d807a1caaa76a535163fcf54))
- use a json to set default map color ([7c52277](https://github.com/12rambau/earthengine-extension/commit/7c522775cdca4c1ec42b45105f614d0bdc3573d4))
- use crosshair cursor for pointing ([ce94f6a](https://github.com/12rambau/earthengine-extension/commit/ce94f6a8a5075cf465ef4c8629653acf92250ef4))

### Bug Fixes

- correct layer manager opacity slider range (0-10 to 0-100) ([57874ca](https://github.com/12rambau/earthengine-extension/commit/57874ca7bca9a2d669d4b6da6d3e52c07a1a0319))
- skip hidden layers in map inspector ([c70d388](https://github.com/12rambau/earthengine-extension/commit/c70d38875465692a491d2edc359bef18530236e4))

## [0.7.0](https://github.com/12rambau/earthengine-extension/compare/v0.6.11...v0.7.0) (2026-09-30)

### Features

- add a marker to the inspector ([67b8ef2](https://github.com/12rambau/earthengine-extension/commit/67b8ef25997998c6cce3bfff5afe6bb28eb85d5e))
- add code snipet for viz params ([bdb6f0f](https://github.com/12rambau/earthengine-extension/commit/bdb6f0f50100d9f86d6d5d207972a2c6f3e2fae4))
- add fallback basemaps and enhance map attribution handling ([10a8764](https://github.com/12rambau/earthengine-extension/commit/10a8764f60318daf61f4f78c0776c27c60282f4a))
- add gamma control ([5e76dfb](https://github.com/12rambau/earthengine-extension/commit/5e76dfbe2cc0ed880422f299fcffa2fdb087e1e2))
- add stretch options ([13a178b](https://github.com/12rambau/earthengine-extension/commit/13a178bfcc485de9e756f9481689c756afbc93c4))
- add the palette management ([3109860](https://github.com/12rambau/earthengine-extension/commit/3109860143238e74e95e3c0be110239086ffc183))
- ajouter la gestion de l'opacité des couches dans le panneau de carte ([42239de](https://github.com/12rambau/earthengine-extension/commit/42239de61bde5754174a5c844a79980192e48d1e))
- improve color management ([b03fcc0](https://github.com/12rambau/earthengine-extension/commit/b03fcc0f5c553b387ec78b9ac57bdfaabe87e6db))
- manage color palette ([484e3bc](https://github.com/12rambau/earthengine-extension/commit/484e3bcfc59b3ae3c54fc09880d27198ae5fe74c))
- **map:** add layer removal controls ([206f8d0](https://github.com/12rambau/earthengine-extension/commit/206f8d00e2235ae09e413ce5759ab709b5227a98))

### Bug Fixes

- add slider uniformisation ([d79c08d](https://github.com/12rambau/earthengine-extension/commit/d79c08db7983b235e0fbdf0cb6781b7079a89b7e))
- enhance layer opacity slider styling and functionality ([d3157d5](https://github.com/12rambau/earthengine-extension/commit/d3157d56bc1938829dc73f91f69248248206dc3c))
- improve attribution handling and optimize session creation in MapTilesService ([77a990f](https://github.com/12rambau/earthengine-extension/commit/77a990fbddc1b478f110ccac2ce7f1e8556e50a9))
- make map tools mutually exclusive ([d2e34f6](https://github.com/12rambau/earthengine-extension/commit/d2e34f6a00633e91a45a7b346cab8ed627b47d9a))
- show layer when selecting scale ([90a0ad3](https://github.com/12rambau/earthengine-extension/commit/90a0ad3a45fdd3ce0ac36545bd4fe4dc8592f71f))
- update @google/earthengine dependency to version 1.7.46 ([9f11bb0](https://github.com/12rambau/earthengine-extension/commit/9f11bb02f04465f9e79d2000847e7b03f4e13fc5))
- update layer visibility and opacity handling in MapPanel and MapLayerManager ([16832d1](https://github.com/12rambau/earthengine-extension/commit/16832d162bf9197ee2198dffc79a247391088641))
- use the google map ([5f1aa32](https://github.com/12rambau/earthengine-extension/commit/5f1aa32f9b40753e16c404225cc8489970c84151))

## [0.6.11](https://github.com/12rambau/earthengine-extension/compare/v0.6.10...v0.6.11) (2026-09-23)

### Bug Fixes

- use baseurl in the docs ([b66635f](https://github.com/12rambau/earthengine-extension/commit/b66635f3e57805f6dc9120b0fd3ea18bc7ecc2df))

## [0.6.10](https://github.com/12rambau/earthengine-extension/compare/v0.6.9...v0.6.10) (2026-09-23)

### Bug Fixes

- sync lockfile during release ([b6ef916](https://github.com/12rambau/earthengine-extension/commit/b6ef916f10f1964633cfa822fa35f95f5afecf6e))

## [0.6.9](https://github.com/12rambau/earthengine-extension/compare/v0.6.8...v0.6.9) (2026-09-23)

### Bug Fixes

- add computeUsageCompare function for accurate sorting of compute usage ([2927f91](https://github.com/12rambau/earthengine-extension/commit/2927f916f96d883cde3ef757aa0b1ac79d3c9fd5))
- add some screenshots ([df80419](https://github.com/12rambau/earthengine-extension/commit/df8041936f30adebb7fbf98ad8a23e1ee1cd2f83))
- add unit-aware duration filter kind for the Duration column ([12f2680](https://github.com/12rambau/earthengine-extension/commit/12f268019e7b761f26c392ef1933324b71d6421f))
- **assets:** make asset type filter a multi-select ([6664977](https://github.com/12rambau/earthengine-extension/commit/6664977f5c4a10280b41b7d22667b6e19c99ce67))
- hide the keys by default ([54aea66](https://github.com/12rambau/earthengine-extension/commit/54aea66966127be9c2645f12d9a75f62629465fd))
- update computeUsage accessor for accurate filtering and display ([09b9464](https://github.com/12rambau/earthengine-extension/commit/09b9464abcdedda4171980104e301f748fb908c8))
- update packages ([485454b](https://github.com/12rambau/earthengine-extension/commit/485454b05e1407a518855be9990b69fc2c00e6c0))
- **webview:** make datepicker filter theme responsive ([2e4a993](https://github.com/12rambau/earthengine-extension/commit/2e4a993e8b3369a7402bfcf6b5ff35c3add634db))

## [0.6.8](https://github.com/12rambau/earthengine-extension/compare/v0.6.7...v0.6.8) (2026-09-15)

### Bug Fixes

- split vsx and vscode release ([5d94918](https://github.com/12rambau/earthengine-extension/commit/5d94918578575a19f0442ada53645c6e5815a27f))

## [0.6.7](https://github.com/12rambau/earthengine-extension/compare/v0.6.6...v0.6.7) (2026-09-15)

### Bug Fixes

- drop files from the gitignore ([377c1ad](https://github.com/12rambau/earthengine-extension/commit/377c1ad95bd7ecfaed22948e6411ecc1fcc2de83))
- update release-it after:bump hook to python/ path ([2ece15e](https://github.com/12rambau/earthengine-extension/commit/2ece15edebc81c823a85117755b9c4b9d233ab75))

## [0.6.6](https://github.com/12rambau/earthengine-extension/compare/v0.6.5...v0.6.6) (2026-08-25)

### Bug Fixes

- act on coderabbit comments ([e42c99e](https://github.com/12rambau/earthengine-extension/commit/e42c99e4aa48bf88e586f14c57a8b85bb41a368c))
- add a copy button to preview ([651bc91](https://github.com/12rambau/earthengine-extension/commit/651bc91b1549ea89a2caff5a946a6bb831752240))
- add a third limit to the task loading mechanism ([8bfac98](https://github.com/12rambau/earthengine-extension/commit/8bfac98369cb47c6979ea53bd9d9224d06d08efd))
- add the doumentation of the new parameter ([4ec3914](https://github.com/12rambau/earthengine-extension/commit/4ec39142b6e85f46ad8d08c219b4fc3c59598470))
- display the parent collection in the image preview ([e8ad5d9](https://github.com/12rambau/earthengine-extension/commit/e8ad5d9477997061e7c4bd5903354285cbdb901a))
- filter tasks and assets managers ([056828e](https://github.com/12rambau/earthengine-extension/commit/056828e782ac90ca17faf4fe30be0b22e9317d04))
- invalidate in-flight reuests when historydays changes ([daf128a](https://github.com/12rambau/earthengine-extension/commit/daf128a2580abe384361042d0d109877d4b088f7))
- keep the active task animation after changing the icon element ([4d899ce](https://github.com/12rambau/earthengine-extension/commit/4d899ce1b083eb88efa432c55cb34284dd23a16f))
- use icons for all types of exports ([ef8ca86](https://github.com/12rambau/earthengine-extension/commit/ef8ca8646e931723fa4e42c41c48d57132517720))

## [0.6.5](https://github.com/12rambau/earthengine-extension/compare/v0.6.4...v0.6.5) (2026-08-24)

## [0.6.4](https://github.com/12rambau/earthengine-extension/compare/v0.6.3...v0.6.4) (2026-08-24)

## [0.6.3](https://github.com/12rambau/earthengine-extension/compare/v0.6.2...v0.6.3) (2026-08-24)

## [0.6.2](https://github.com/12rambau/earthengine-extension/compare/v0.6.1...v0.6.2) (2026-08-07)

## [0.6.1](https://github.com/12rambau/earthengine-extension/compare/v0.6.0...v0.6.1) (2026-08-07)

## [0.6.0](https://github.com/12rambau/earthengine-extension/compare/v0.5.0...v0.6.0) (2026-08-03)

## [0.5.0](https://github.com/12rambau/earthengine-extension/compare/v0.4.1...v0.5.0) (2026-07-31)

## [0.4.1](https://github.com/12rambau/earthengine-extension/compare/v0.4.0...v0.4.1) (2026-07-24)

## [0.4.0](https://github.com/12rambau/earthengine-extension/compare/v0.3.1...v0.4.0) (2026-07-24)

## [0.3.1](https://github.com/12rambau/earthengine-extension/compare/v0.3.0...v0.3.1) (2026-07-23)

## [0.3.0](https://github.com/12rambau/earthengine-extension/compare/v0.2.1...v0.3.0) (2026-07-23)

## [0.2.1](https://github.com/12rambau/earthengine-extension/compare/v0.2.0...v0.2.1) (2026-07-22)

## 0.2.0 (2026-07-22)

# Change Log

All notable changes to the "earthengine" extension will be documented in this file.

Check [Keep a Changelog](http://keepachangelog.com/) for recommendations on how to structure this file.

## [Unreleased]

## [0.1.0] — 2026-07-22

### Added

- OAuth2 & service account authentication with multi-profile support
- Asset browser with lazy loading, preview panel, asset manager, and folder creation
- Export & Import task monitor with auto-refresh and cancel
- STAC dataset catalog (Google / Publishers / Community)
- `ee.*` API docs tree with search and rich tooltips
- Interactive Leaflet map panel with Python bridge (`earthengine_vscode_map.py`)
