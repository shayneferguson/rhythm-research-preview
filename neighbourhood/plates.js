// Static editions follow the original Crate IDs even if tape order changes.
const editionsByTrack = new Map(Object.entries({"8abe209c3788e189361c":0,"6e89942b215bcf40a5d6":1,"95b20ba7b862ffdae45c":2,"6b680edba61bfba66149":3,"85c21d159500092031ef":4,"05834d475fef0a1569ab":5,"5b7bb8eed8bf57b1acdb":6,"8550526d4ae9c3e8dc2d":7,"566e7df5e901b3e87a50":8,"42ff76d2234298e1880b":9,"8ea555c4221493f943e7":10,"6bbc0757c0bbfc6a7f4e":11,"e58298c8d4266f4d0eed":12,"ea084d70a7502615ee9d":13,"84bee46d75985fae19c8":14,"0a527c79b7827dc2a537":15,"587de297e08dbd046869":16,"5553f8598731ee045f97":17,"06153b225b17a89a7f64":18,"2a66d8cfd7d55afe3d2b":19,"24bd736bfafc17d2560b":20,"52208166a0d8ee79ccbe":21,"fa846d6d4edd2aec0870":22,"cfd75172dbb128a5cd41":23,"0b3e9b2e766ce761e7fb":24,"43a4ceb241094c7cb2ed":25,"262a356fec88a9fa037a":26,"6e230e5f086da25c33fe":27,"f831e463dc4b1eda4bf5":28,"cc992008381860eead39":29,"481bee0c884909fb1f24":30,"6df58d7885eca2982728":31,"df32977cc6e210a7512d":32}))
function coverArt(track){
 const n=editionsByTrack.get(track.id)
 return Promise.resolve(n==null?'h1.jpg':'rr'+n+'.jpg')
}
