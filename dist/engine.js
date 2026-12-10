(function(root){'use strict';
var DP_DATA = {"mythos": {"90": {"name": "Randolph Carter", "vp": "?", "sanity": true, "claim": "Add 3 Mythos cards to the Mythos row. Then, Ritual+.", "endgame": "Gain 1 VP for each Mythos card you have claimed, including this one."}, "65": {"name": "Cthulhu", "vp": "cultist2", "sanity": true, "claim": "Place the Cthulhu standee on any City Space. Move all cubes from that City and on its Primary Asset card to Limbo. Then, obliterate all Recruited Agents, Deep Ones, and Primary Asset cards there. Move all Main Agents to an adjacent City Space of your choice. Any player controlling the City loses control of it.", "ongoing": "Players cannot place or move Agents onto or through the City with the Cthulhu standee or claim that City."}, "14": {"name": "Disciples", "free": "Once per turn, add a cube to a City Space with 1 of your Agents."}, "10": {"name": "Herbert West", "vp": "generic1", "sanity": true, "ongoing": "You may claim Recruited Agents you assassinate. Place Agents claimed this way on the same City in which they were assassinated."}, "150": {"name": "Silver Key", "vp": "generic1", "ongoing": "Reveal the top card of the Cache deck after performing a claim action. Then, choose to obliterate or claim it without sanity test. Immediately place an Agent claimed this way on any City Space."}, "59": {"name": "Hastur", "vp": "cultist1", "sanity": true, "claim": "Reveal cards from the top of the Cache deck until an Agent is revealed. Claim that Agent and place it on any City Space.", "ongoing": "Your Recruited Agents' cards gain skull and may also use it to assassinate Revenants."}, "104": {"name": "Lost City", "claim": "Claim the R'lyeh City Asset card and immediately gain 4 VP."}, "130": {"name": "Danvers State Hospital", "vp": "generic1", "claim": "Return a sanity token to the bag or choose any 1 player to take a sanity test."}, "121": {"name": "Mi-Go", "sanity": true, "keyword": "migo", "claim": "Place the Mi-Go token on any City Space.", "ongoing": "Mi-Go is considered to be a Recruited Agent. Mi-Go cannot be assassinated, claimed, obliterated, or become a Revenant. Other Recruited Agents, their cards, and tokens in the same City as Mi-Go are considered blank and do not add Agent influence."}, "15": {"name": "The Black Goat", "vp": "cultist1", "sanity": true, "claim": "Gain a cube from the general supply.", "ongoing": "After taking an action to add any cube, you may add another cube to a Primary Asset card."}, "0": {"name": "Henry Armitage", "claim": "Investigation+", "ongoing": "Increase your hand size limit to 6 instead of 5."}, "134": {"name": "Dagon", "vp": "cultist1", "sanity": true, "claim": "Add the cube that you would move to Limbo by claiming this card to a Primary Asset card or City Space instead.", "ongoing": "You may claim cards where you are tied for cubes.", "endgame": "You win all ties during scoring."}, "51": {"name": "Ceremony", "claim": "Reveal the top 3 Mythos cards and choose 1 to claim. Obliterate this and the unchosen Mythos cards. Then, Investigation+ or Ritual+, whichever track is lower. If tied, you choose."}, "20": {"name": "Nikola Tesla", "sanity": true, "ongoing": "Gain 1 action the first time you claim a card on your turn."}, "140": {"name": "The Whateleys", "sanity": true, "claim": "Place the Whateley tokens faceup on this card.", "ongoing": "Flip 1 Whateley token facedown to gain its resources as part of an action.", "action": "Flip all facedown Whateley tokens faceup."}, "11": {"name": "Offering", "free": "Once per turn, you may discard 1 Asset card from your hand to draw 1 Asset card."}, "131": {"name": "Nyarlathotep", "vp": "cultist1", "sanity": true, "claim": "Place 2 Locks.", "ongoing": "You may claim cards and Cities with a Lock. Remove the Lock when you do."}, "123": {"name": "Carl Jung", "claim": "You may give this card to another player.", "ongoing": "You require 5 sanity tokens to be driven insane instead of 3."}, "23": {"name": "De Vermis Mysteriis", "sanity": true, "free": "Obliterate this card to claim a Mythos or Primary Asset card with 2 or more of your cubes on it."}, "32": {"name": "J. Edgar Hoover", "free": "Once per turn, you may place 1 Asset card from your hand on this card facedown OR return all cards placed here back into your hand.", "ongoing": "There cannot be more than 3 Asset cards on this card. You may look at these cards at any time."}, "122": {"name": "Imposter", "claim": "Place your Allegiance card under this card.", "ongoing": "You are considered to be of the opposite Allegiance of your card. Other players cannot look at or reveal your Allegiance card."}, "91": {"name": "William Randolph Hearst", "claim": "Investigation+ Investigation+ or Ritual+ Ritual+.", "ongoing": "Gold on your cards may be used as cubes (Influence)."}, "13": {"name": "Pandemonium", "vp": "generic-3", "claim": "Give this card to another player.", "ongoing": "Give this card to another player after gaining a sanity token. This card cannot be given to another player if you would be driven to insanity and trigger the end of the game."}, "101": {"name": "Yog-Sothoth", "vp": "cultist1", "sanity": true, "claim": "Gain 1 action.", "ongoing": "You may add the first Primary Asset card you claim each turn to your hand."}}, "cities": {"Boston": ["inf", "power", "ritual+"], "Atlanta": ["gold", "invest+", "invest+"], "St. Louis": ["inf", "invest+", "invest+"], "Washington D.C.": ["inf", "ritual+", "ritual+"], "Chicago": ["power", "power"], "Charleston": ["inf", "inf"], "Pittsburgh": ["power", "invest+", "invest+"], "New York City": ["invest+", "ritual+"], "Indianapolis": ["inf", "gold", "gold", "invest+"], "New Orleans": ["invest+", "invest-", "ritual-", "ritual+"], "Detroit": ["gold", "gold", "gold"], "R'lyeh": ["inf", "power", "gold", "invest+", "ritual+"], "Arkham": ["invest+", "invest+", "ritual+", "ritual+"]}, "rlyeh_text": "RESPONSE: Sanity test after you play this card as part of an action. RESPONSE: Lose 4 VP if this card is obliterated from your hand or discard pile.", "behavior": {"75": {"c1": "Cultist effect", "c2": "Claims a Mythos card. Adds cube to Primary card in its City.", "power": 0, "inf": 1}, "35": {"c1": "Claims a City. Skull.", "c2": "Claims a Primary Asset card. Adds cube to its City Space.", "power": 1, "inf": 1}, "68": {"c1": "Claims a Mythos card. Adds cube to Primary card in its City.", "c2": "Cultist effect", "power": 0, "inf": 1}, "116": {"c1": "Claims a City. Adds cube to an available Mythos card.", "c2": "Sanity-test. Adds cube to Primary card in its City.", "power": 2, "inf": 1}, "137": {"c1": "Claims a Primary Asset card. Adds cube to an available Mythos card.", "c2": "Skull. Adds cube to its City Space.", "power": 2, "inf": 1}, "118": {"c1": "Skull. Adds cube to its City Space.", "c2": "Claims a Primary Asset card. Adds cube to an available Mythos card.", "power": 1, "inf": 1}, "148": {"c1": "Claims a Primary Asset card. Adds cube to its City Space.", "c2": "Claims a City. Skull.", "power": 3, "inf": 1}, "132": {"c1": "Sanity-test(green). Adds cube to Primary card in its City.", "c2": "Claims a City. Adds cube to an available Mythos card.", "power": 3, "inf": 1}}, "elder": {"Dagon": {"goal": "Dagon immediately wins once the Ritual track is 8 or more spaces ahead of the Investigation track.", "c1": "Removes all Locks from City Spaces not controlled by a Cultist. Then, claims a City, if able.", "c2": "Investigation-. Otherwise, Ritual+."}, "Hastur": {"goal": "Hastur immediately wins once it has claimed 4 or more Agents. Place all Agents claimed by Cultists next to this card.", "c1": "Adds a cube to each of the first 3 Primary Asset cards.", "c2": "Claims the first Primary Asset card with 4 or more Cultist cubes. Then, claims the top card of the Cache. Otherwise, Ritual+."}, "Cthulhu": {"goal": "Cthulhu immediately wins once 5 or more City Spaces have no remaining Primary Asset cards.", "c1": "Adds a cube to the Primary Asset card in each City adjacent to the City this Cultist is in, following the path order.", "c2": "Obliterates the top Asset card in the first City. Place all cubes from that card into Limbo."}, "Nyarlathotep": {"goal": "Nyarlathotep immediately wins once 5 or more Gates are open(green).", "c1": "Moves to the first City with a dormant Gate that is neither closed nor open. Then, Ritual+.", "c2": "Open(green) Gate in its City as though it has 2 more Power. Otherwise, Ritual+."}, "Yog-Sothoth": {"goal": "Yog-Sothoth immediately wins once it claims 5 or more Mythos cards.", "c1": "Retrieves all its cubes from Limbo. Then, adds a cube to each available Mythos card, if able.", "c2": "Claims a Primary Asset card if able and adds this Cultist's cube from that card to an available Mythos card. Otherwise, adds cube to an available Mythos card."}, "The Black Goat": {"goal": "The Black Goat immediately wins once it has claimed 4 or more cards of any type with sanity icon. Place all cards with sanity icon claimed by Cultists next to this card.", "c1": "Adds a cube to the first Primary Asset card with sanity icon. Otherwise, Ritual+.", "c2": "Adds a Mythos card to the Mythos row. Then, adds 2 cubes to the first Mythos card with sanity icon. Otherwise, Ritual+."}}, "solo_cultists": {"cultist1": {"unrevealed": {"power": 1, "gold": 1, "influence": 2, "text": "You cannot claim the City in which this Cultist is present or its Primary Asset card."}, "revealed": {"power": 1, "gold": 1, "influence": 1, "vp": "cultist-3", "text": "REVEALED"}}, "cultist2": {"unrevealed": {"power": 2, "gold": 1, "influence": 1, "text": "You cannot claim the City in which this Cultist is present or its Primary Asset card."}, "revealed": {"power": 1, "gold": 1, "influence": 1, "vp": "cultist-3", "text": "REVEALED"}}}, "allegiance": {"Cultist": {"side": "cultist"}, "Investigator": {"side": "investigator"}, "Dissident Investigator": {"side": "investigator", "dissident": true, "text": "If your Allegiance is revealed, lose 3 VP at the end of the game."}, "Dissident Cultist": {"side": "cultist", "dissident": true, "text": "If your Allegiance is revealed, lose 3 VP at the end of the game."}, "deck": ["Cultist", "Dissident Investigator", "Investigator", "Dissident Cultist", "Investigator", "Cultist"]}, "start": {"Tuesday": {"120": {"res": ["inf"], "text": "ACTION: Place or remove a Lock"}, "74": {"res": ["gold", "gold"], "text": ""}, "112": {"res": ["power", "inf"], "text": ""}, "151": {"res": ["power", "power"], "text": "ACTION: skull or seal in Main Agent's city, obliterate"}, "125": {"res": ["inf", "inf"], "text": ""}, "37": {"res": ["gold", "inf"], "text": ""}, "129": {"res": ["inf"], "text": ""}, "34": {"res": ["gold", "power"], "text": ""}}, "Wednesday": {"67": {"res": ["gold", "power"], "text": ""}, "136": {"res": ["gold"], "text": ""}, "77": {"res": ["power", "inf"], "text": ""}, "42": {"res": ["inf"], "text": "ACTION: Place or remove a Lock"}, "6": {"res": ["inf", "inf"], "text": ""}, "53": {"res": ["gold", "inf"], "text": ""}, "106": {"res": ["inf"], "text": ""}, "96": {"res": ["power", "power"], "text": "ACTION (skull or seal in Main Agent's city, obliterate)"}}, "Friday": {"12": {"res": ["gold", "power"], "text": ""}, "80": {"res": ["power", "power"], "text": "ACTION (skull or seal, obliterate)"}, "21": {"res": ["inf"], "text": ""}, "40": {"res": ["gold"], "text": ""}, "87": {"res": ["gold", "inf"], "text": ""}, "94": {"res": ["inf"], "text": "ACTION: Place or remove a Lock"}, "128": {"res": ["power", "inf"], "text": ""}, "26": {"res": ["power", "inf"], "text": ""}, "44": {"res": ["inf", "inf"], "text": ""}, "99": {"res": ["gold", "gold"], "text": ""}}, "Monday": {"78": {"res": ["inf", "inf"], "text": ""}, "82": {"res": ["gold", "gold"], "text": ""}, "61": {"res": ["power", "power"], "text": "ACTION (skull or seal, obliterate)"}, "84": {"res": ["inf"], "text": ""}, "149": {"res": ["power", "inf"], "text": ""}, "17": {"res": ["power", "inf"], "text": ""}, "119": {"res": ["inf"], "text": "ACTION: Place or remove a Lock"}, "144": {"res": ["gold", "power"], "text": ""}, "56": {"res": ["gold"], "text": ""}, "60": {"res": ["gold", "inf"], "text": ""}}, "Thursday": {"4": {"res": ["power", "inf"], "text": ""}, "25": {"res": ["inf"], "text": "ACTION: Place or remove a Lock"}, "49": {"res": ["inf", "inf"], "text": ""}, "22": {"res": ["inf"], "text": ""}, "70": {"res": ["gold"], "text": ""}, "135": {"res": ["gold", "power"], "text": ""}, "143": {"res": ["power", "power"], "text": "ACTION (skull or seal, obliterate)"}, "58": {"res": ["gold", "inf"], "text": ""}}}, "start_deck_guids": {"88fc09": "Tuesday", "962e06": "Wednesday", "078d79": "Friday", "eae94a": "Monday", "b40adc": "Thursday"}, "primary": {"98": {"name": "Miskatonic University", "res": ["gold", "inf"], "text": "FREE: draw 2", "count": 1}, "114": {"name": "Miskatonic University", "res": ["gold", "inf"], "text": "FREE: draw 2", "count": 1}, "69": {"name": "Miskatonic University", "res": ["gold", "inf"], "text": "FREE: draw 2", "count": 1}, "5": {"name": "FBI", "res": ["power", "inf"], "text": "ACTION: another player retrieves 2 cubes from a City Space or Primary card of your choice; add 1 cube to a City Space", "count": 2}, "126": {"name": "Lethal Conspirator", "res": ["gold", "inf"], "text": "FREE: skull or seal with 1 of your Agents, obliterate", "count": 1}, "124": {"name": "Shoggoth", "res": [], "text": "FREE: skull in any City regardless of Agent presence, city control value as 0, obliterate", "count": 2, "sanity": 1}, "2": {"name": "Freemasons", "res": ["inf"], "text": "FREE: discard any number of cards to draw that many", "count": 3}, "102": {"name": "Agent Rock Samson", "res": ["invest+", "inf"], "text": "ACTION seal", "count": 1, "agent": 1, "vp": "investigator1"}, "18": {"name": "Roadster", "res": ["gold", "gold", "power"], "text": "ACTION: draw 1, move any of your Agents to any City Space", "count": 1}, "39": {"name": "Agent George Bright", "res": ["inf"], "text": "FREE seal", "count": 1, "agent": 1}, "145": {"name": "Harry Houdini", "res": ["inf"], "text": "Cannot be assassinated", "count": 1, "agent": 1}, "71": {"name": "Saboteur", "res": [], "text": "CLAIM: move up to 2 cubes from a card/City Space to Limbo, place this card in another player's discard", "count": 1}, "72": {"name": "Agent Stephanie St. Claire", "res": ["gold", "gold", "inf", "inf"], "text": "ACTION skull", "count": 1, "agent": 1}, "97": {"name": "Agent Kana Mishima", "res": ["ritual+", "ritual+", "invest+", "invest+", "gold", "inf"], "text": "", "count": 1, "agent": 1, "vp": "generic1"}, "108": {"name": "Necronomicon", "res": ["power"], "text": "CLAIM: gain 3 VP; RESPONSE: lose 3 VP if obliterated from hand or discard", "count": 1, "sanity": 1}, "109": {"name": "Vicious Conspirator", "res": ["gold", "power"], "text": "FREE: skull or protect with 1 of your Agents, obliterate", "count": 1}, "142": {"name": "Martial Law", "res": ["gold", "inf"], "text": "ACTION: place Martial Law token in a City you control; others retrieve all cubes there, then add 1 cube to each adjacent City Space; obliterate", "count": 1}, "127": {"name": "Otherworldly Gate", "res": ["power", "inf"], "text": "ACTION: seal or protect with 1 of your Agents; obliterate", "count": 2}, "133": {"name": "Otherworldly Gate", "res": ["power", "inf"], "text": "ACTION: seal or protect with 1 of your Agents; obliterate", "count": 1}, "47": {"name": "TNT", "res": ["power", "power", "power"], "text": "RESPONSE: obliterate after it is played as part of an action", "count": 2}, "115": {"name": "Secret Order", "res": ["ritual+", "invest+"], "text": "ACTION: add any number of your Limbo cubes to a card/City; then ritual+ or invest+, whichever track is lower, tie your choice", "count": 1}, "113": {"name": "Agent Barnaby Black", "res": ["power", "inf"], "text": "ACTION skull or seal", "count": 1, "agent": 1}, "62": {"name": "Agent Lilian La France", "res": ["invest+", "inf"], "text": "Moves to adjacent city free once per turn", "count": 1, "agent": 1, "vp": "investigator1"}, "139": {"name": "Corruption", "res": ["gold", "gold"], "text": "ACTION: claim 1 uncontrolled City or another player's Recruited Agent sharing a City Space with your Main Agent; obliterate", "count": 1}, "141": {"name": "Agent Daiyu Hark", "res": ["gold", "inf"], "text": "ACTION: add up to 2 cubes from Limbo to any Mythos card in the row", "count": 1, "agent": 1}, "55": {"name": "Night-Gaunt", "res": [], "text": "FREE: another player of your choice must take a sanity test and discard 1 random card from hand", "count": 1, "sanity": 1}, "85": {"name": "Agent Moses Fleet", "res": ["inf"], "text": "ACTION: seal or return a sanity token to the bag", "count": 1, "agent": 1}, "9": {"name": "Agent Alice Ochs", "res": ["invest+", "invest+", "gold", "gold"], "text": "Adds 2 Agent influence", "count": 1, "agent": 1, "vp": "investigator1"}, "73": {"name": "Deep Ones", "res": [], "text": "CLAIM: place 4 Deep One tokens on any City Space; ACTION: end the game if all 8 Deep Ones are in play, otherwise place up to 2 on any City Space then claim 1 City with control value <= Deep Ones there", "count": 1, "sanity": 1}, "93": {"name": "Propaganda", "res": ["inf"], "text": "FREE: gain a cube from supply, add a cube", "count": 2}, "95": {"name": "Arcane Conspirator", "res": ["power", "inf"], "text": "FREE: seal or protect with 1 of your Agents, obliterate", "count": 1}, "36": {"name": "Dimensional Anomaly", "res": ["ritual+", "invest+", "power", "inf"], "text": "CLAIM: obliterate all Primary cards under this card, add 1 Mythos card to the row", "count": 1}, "88": {"name": "Elder Sign", "res": [], "text": "ACTION: place a lock or move a lock from one card/City Space to another", "count": 1}, "31": {"name": "Revenants", "res": [], "text": "Revenant Agents can't be assassinated; CLAIM: flip Main Agent to Revenant side; ACTION: flip 1 Recruited Agent to Revenant side or claim another player's Recruited Agent sharing a City with one of your Revenant Agents", "count": 1, "sanity": 1}, "147": {"name": "Wall Street", "res": ["gold", "gold"], "text": "FREE: draw 1, add 2 cubes", "count": 1}, "92": {"name": "Agent James Horus Rose", "res": ["ritual+", "ritual+", "invest-", "invest-", "inf"], "text": "ACTION skull or protect", "count": 1, "agent": 1}, "1": {"name": "Anarchists", "res": ["ritual+", "invest+", "power", "power"], "text": "", "count": 1}, "76": {"name": "Agent Isabella Impossible", "res": ["inf"], "text": "ACTION skull or seal, discard any number of cards", "count": 1, "agent": 1}, "7": {"name": "Hart Island", "res": [], "text": "FREE: obliterate 1 card from hand, discard, or a Primary card on a City without cubes", "count": 1}, "105": {"name": "Agent Eunice Hunt", "res": ["invest+", "inf", "inf"], "text": "", "count": 1, "agent": 1, "vp": "investigator2"}, "8": {"name": "Agent Nelson Coin", "res": ["inf"], "text": "ACTION seal or remove a lock", "count": 1, "agent": 1}, "46": {"name": "Agent Adsila Chavos", "res": ["ritual+", "invest-", "inf"], "text": "ACTION skull or move a lock", "count": 1, "agent": 1}, "50": {"name": "Agent Father Lachlan", "res": ["invest+", "invest+"], "text": "ACTION seal or retrieve all your Limbo cubes", "count": 1, "agent": 1, "vp": "investigator1"}, "79": {"name": "Explorers Club", "res": [], "text": "ACTION: retrieve 2 cubes, add 2 cubes", "count": 2}, "19": {"name": "Agent Gerard Lescaux", "res": ["ritual+", "ritual+", "inf"], "text": "ACTION skull or seal", "count": 1, "agent": 1}, "86": {"name": "Agent Arnold Rothstein", "res": ["ritual+", "inf", "inf"], "text": "FREE skull", "count": 1, "agent": 1}, "3": {"name": "Agent \"The Widow\"", "res": ["inf"], "text": "ACTION skull and check the Allegiance card of the player who controlled that agent", "count": 1, "agent": 1}, "33": {"name": "Shining Trapezohedron", "res": ["inf", "inf"], "text": "", "count": 1, "sanity": 1}, "29": {"name": "Agent Wyatt Earp", "res": ["ritual-", "inf", "inf"], "text": "ACTION: seal without sanity test", "count": 1, "agent": 1}, "111": {"name": "Strange Aeons", "res": ["ritual+", "invest+", "inf"], "text": "CLAIM: claim Arkham and add its City card to your hand", "count": 1, "sanity": 1}, "48": {"name": "Agent Eliot Ness", "res": ["ritual-", "invest+", "inf"], "text": "ACTION seal", "count": 1, "agent": 1, "vp": "investigator1"}, "45": {"name": "Agent Buffalo Buella May", "res": ["invest+", "invest+", "inf", "inf"], "text": "", "count": 1, "agent": 1, "vp": "investigator1"}}, "_notes": "Primary entries from visual reading; 'inf' = Influence cube icon. Cards' exact per-icon details to be re-verified by audit.", "startDecks": {"Tuesday": {"120": 1, "74": 1, "112": 2, "151": 1, "125": 1, "37": 2, "129": 1, "34": 1}, "Wednesday": {"67": 1, "136": 1, "77": 2, "42": 1, "6": 1, "53": 2, "106": 1, "96": 1}, "Friday": {"12": 1, "80": 1, "21": 1, "40": 1, "87": 1, "94": 1, "128": 1, "26": 1, "44": 1, "99": 1}, "Monday": {"78": 1, "82": 1, "61": 1, "84": 1, "149": 1, "119": 1, "144": 1, "17": 1, "56": 1, "60": 1}, "Thursday": {"4": 2, "25": 1, "49": 1, "22": 1, "70": 2, "135": 1, "143": 1, "58": 1}}, "agentTokens": {"145": {"token": 4, "power": 2}, "76": {"token": 5, "power": 1}, "113": {"token": 6, "power": 1}, "8": {"token": 7, "power": 1}, "50": {"token": 8, "power": 0}, "86": {"token": 9, "power": 2}, "62": {"token": 10, "power": 1}, "9": {"token": 11, "power": 0}, "92": {"token": 12, "power": 1}, "48": {"token": 13, "power": 1}, "105": {"token": 16, "power": 0}, "19": {"token": 17, "power": 1}, "102": {"token": 18, "power": 1}, "141": {"token": 19, "power": 1}, "85": {"token": 20, "power": 1}, "39": {"token": 21, "power": 1}, "46": {"token": 22, "power": 1}, "97": {"token": 23, "power": 0}, "72": {"token": 24, "power": 1}, "3": {"token": 25, "power": 1}, "45": {"token": 26, "power": 1}, "29": {"token": 27, "power": 2}}, "mainPower": 1, "mythosNames": {"90": "Randolph Carter", "65": "Cthulhu", "14": "Disciples", "10": "Herbert West", "150": "Silver Key", "59": "Hastur", "104": "Lost City", "130": "Danvers State Hospital", "121": "Mi-Go", "15": "The Black Goat", "0": "Henry Armitage", "134": "Dagon", "51": "Ceremony", "20": "Nikola Tesla", "140": "The Whateleys", "11": "Offering", "131": "Nyarlathotep", "123": "Carl Jung", "23": "De Vermis Mysteriis", "32": "J. Edgar Hoover", "122": "Imposter", "91": "William Randolph Hearst", "13": "Pandemonium", "101": "Yog-Sothoth"}, "board": {"_note": "Extraído del tablero del mod (imagen 6878x6849) y del track board. grid col,row: col 0-3 izq-der, row 0-2 arriba-abajo", "cities": [{"id": "chicago", "name": "Chicago", "col": 0, "row": 0, "control": 6, "gate": 3, "reminder": ["power", "power"]}, {"id": "detroit", "name": "Detroit", "col": 1, "row": 0, "control": 4, "gate": 4, "reminder": ["gold", "gold", "gold"]}, {"id": "boston", "name": "Boston", "col": 2, "row": 0, "control": 4, "gate": 4, "reminder": ["ritual+", "power", "inf"]}, {"id": "arkham", "name": "Arkham", "col": 3, "row": 0, "control": 2, "gate": 7, "reminder": ["invest+", "invest+", "ritual+", "ritual+"]}, {"id": "stlouis", "name": "St. Louis", "col": 0, "row": 1, "control": 4, "gate": 5, "reminder": ["invest+", "invest+", "inf"]}, {"id": "indianapolis", "name": "Indianapolis", "col": 1, "row": 1, "control": 3, "gate": 5, "reminder": ["invest+", "gold", "gold", "inf"]}, {"id": "pittsburgh", "name": "Pittsburgh", "col": 2, "row": 1, "control": 3, "gate": 6, "reminder": ["invest+", "invest+", "power"]}, {"id": "nyc", "name": "New York City", "col": 3, "row": 1, "control": 6, "gate": 3, "reminder": ["invest+", "ritual+"]}, {"id": "neworleans", "name": "New Orleans", "col": 0, "row": 2, "control": 3, "gate": 6, "reminder": ["invest-", "invest+", "ritual-", "ritual+"]}, {"id": "atlanta", "name": "Atlanta", "col": 1, "row": 2, "control": 4, "gate": 4, "reminder": ["invest+", "invest+", "gold"]}, {"id": "charleston", "name": "Charleston", "col": 2, "row": 2, "control": 3, "gate": 5, "reminder": ["inf", "inf"]}, {"id": "dc", "name": "Washington D.C.", "col": 3, "row": 2, "control": 5, "gate": 5, "reminder": ["ritual+", "ritual+", "inf"]}], "routes": [["chicago", "detroit", 1], ["detroit", "boston", 2], ["boston", "arkham", 1], ["arkham", "dc", 3], ["chicago", "stlouis", 1], ["chicago", "indianapolis", 1], ["detroit", "indianapolis", 1], ["boston", "pittsburgh", 1], ["boston", "nyc", 1], ["stlouis", "indianapolis", 1], ["indianapolis", "pittsburgh", 1], ["pittsburgh", "nyc", 1], ["stlouis", "neworleans", 1], ["indianapolis", "atlanta", 1], ["pittsburgh", "atlanta", 1], ["pittsburgh", "dc", 2], ["nyc", "dc", 1], ["neworleans", "atlanta", 2], ["atlanta", "charleston", 1], ["charleston", "dc", 1]], "deckDepleted": {"ritualPlus": 2, "addMythosToRow": 1}, "cultistPath_inferred": ["arkham", "boston", "detroit", "chicago", "stlouis", "indianapolis", "pittsburgh", "nyc", "dc", "charleston", "atlanta", "neworleans"], "tracks": {"alignmentTrackLen": 16, "start": 0, "endIndex": 15, "vpByIndex": [0, 0, 0, 2, 2, 2, 4, 4, 4, 6, 6, 6, 9, 9, 9, 12], "vpTrack": {"min": -5, "max": 35, "start": 0}, "endThresholdByPlayers": {"1": 35, "2": 33, "3": 30, "4": 26, "5": 22}}, "icons": {"gold": "Oro (lingote): Comprar Influencia (2 oro=1 cubo) y Viajar (coste de rutas)", "influence": "Cubo gris: Añadir/Recuperar/Reclamar Influencia", "power": "Puño azul: Poder (asesinar, sellar/proteger)", "ritual+": "triángulo verde arriba", "ritual-": "triángulo verde abajo", "invest+": "triángulo rojo arriba", "invest-": "triángulo rojo abajo"}}, "cityCardGroups": {"64": "Boston", "52": "Atlanta", "138": "St. Louis", "24": "Washington D.C.", "16": "Chicago", "27": "Charleston", "57": "Pittsburgh", "54": "New York City", "110": "Indianapolis", "146": "New Orleans", "38": "Detroit", "117": "R'lyeh", "103": "Arkham"}};


/* ===== Cthulhu: Dark Providence — motor de reglas (WIP rulebook) =====
   Prompts por generadores: cada `yield` pide una decisión a un jugador.
   Todo el estado vive en g.s (JSON serializable). RNG sembrado => reproducible. */
const D = (typeof DP_DATA !== 'undefined') ? DP_DATA : require('./data.js');
const CITIES = D.board.cities;               // 12 ciudades
const CID = {}; CITIES.forEach((c, i) => CID[c.id] = i);
const NC = CITIES.length;
const ROUTES = D.board.routes.map(r => [CID[r[0]], CID[r[1]], r[2]]);
const ADJ = Array.from({ length: NC }, () => []);
ROUTES.forEach(([a, b, c]) => { ADJ[a].push([b, c]); ADJ[b].push([a, c]); });
const TRACK_END = 15;
const VP_BY_IDX = D.board.tracks.vpByIndex;
const END_VP = D.board.tracks.endThresholdByPlayers;
const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const COLORS = ['red', 'blue', 'green', 'yellow', 'purple'];
const CITY_BY_NAME = {}; CITIES.forEach((c, i) => CITY_BY_NAME[c.name] = i);
// camino fijo de cultistas (modo solitario): Arkham -> Nueva Orleans
const CULT_PATH = D.board.cultistPath_inferred.map(id => CID[id]);

function mulberry(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- definiciones de cartas ---------- */
function defOf(card) {
  if (card.k === 'start') { const d = D.start[card.wd][card.g]; return Object.assign({ name: 'Starting Asset' }, d); }
  if (card.k === 'primary') return D.primary[card.g];
  if (card.k === 'city') { const nm = D.cityCardGroups[card.g]; return { name: nm, res: D.cities[nm] || [], text: nm === "R'lyeh" ? D.rlyeh_text : '', city: nm }; }
  if (card.k === 'mythos') return D.mythos[card.g];
  return {};
}
function agentInfo(card) { return card.k === 'primary' && D.primary[card.g].agent ? D.agentTokens[card.g] : null; }
const SOLO_MYTHOS_OUT = ['Imposter', 'Mi-Go', 'Pandemonium'];

/* ---------- acciones de cartas (por nombre / id de inicio) ---------- */
// t: 'A' ACTION, 'F' FREE ACTION. who: 'main' | 'self' (el Agente de la carta) | 'any' (cualquier Agente tuyo)
const ACTS = {
  lockStart: { t: 'A', fn: 'lock' },
  skullsealMain: { t: 'A', fn: 'skullsealMain' },
};
const CARD_ACTS = {
  'Miskatonic University': [{ t: 'F', fn: 'draw2' }],
  'FBI': [{ t: 'A', fn: 'fbi' }],
  'Lethal Conspirator': [{ t: 'F', fn: 'sk_se', who: 'any', obl: 1 }],
  'Vicious Conspirator': [{ t: 'F', fn: 'sk_pr', who: 'any', obl: 1 }],
  'Arcane Conspirator': [{ t: 'F', fn: 'se_pr', who: 'any', obl: 1 }],
  'Shoggoth': [{ t: 'F', fn: 'shoggoth', obl: 1 }],
  'Freemasons': [{ t: 'F', fn: 'freemasons' }],
  'Roadster': [{ t: 'A', fn: 'roadster' }],
  'Martial Law': [{ t: 'A', fn: 'martial', obl: 1 }],
  'Otherworldly Gate': [{ t: 'A', fn: 'otherGate', who: 'any', obl: 1 }],
  'Secret Order': [{ t: 'A', fn: 'secretOrder' }],
  'Corruption': [{ t: 'A', fn: 'corruption', obl: 1 }],
  'Night-Gaunt': [{ t: 'F', fn: 'nightgaunt' }],
  'Deep Ones': [{ t: 'A', fn: 'deepones' }],
  'Propaganda': [{ t: 'F', fn: 'propaganda' }],
  'Elder Sign': [{ t: 'A', fn: 'eldersign' }],
  'Revenants': [{ t: 'A', fn: 'revenants' }],
  'Wall Street': [{ t: 'F', fn: 'wallstreet' }],
  'Hart Island': [{ t: 'F', fn: 'hart' }],
  'Explorers Club': [{ t: 'A', fn: 'explorers' }],
  // Agentes (la acción la realiza el Agente de la propia carta)
  'Agent Rock Samson': [{ t: 'A', fn: 'se', who: 'self' }],
  'Agent George Bright': [{ t: 'F', fn: 'se', who: 'self' }],
  'Agent Stephanie St. Claire': [{ t: 'A', fn: 'sk', who: 'self' }],
  'Agent Barnaby Black': [{ t: 'A', fn: 'sk_se', who: 'self' }],
  'Agent Daiyu Hark': [{ t: 'A', fn: 'daiyu', who: 'self' }],
  'Agent Moses Fleet': [{ t: 'A', fn: 'moses', who: 'self' }],
  'Agent James Horus Rose': [{ t: 'A', fn: 'sk_pr', who: 'self' }],
  'Agent Isabella Impossible': [{ t: 'A', fn: 'isabella', who: 'self' }],
  'Agent Nelson Coin': [{ t: 'A', fn: 'nelson', who: 'self' }],
  'Agent Adsila Chavos': [{ t: 'A', fn: 'adsila', who: 'self' }],
  'Agent Father Lachlan': [{ t: 'A', fn: 'lachlan', who: 'self' }],
  'Agent Gerard Lescaux': [{ t: 'A', fn: 'sk_se', who: 'self' }],
  'Agent Arnold Rothstein': [{ t: 'F', fn: 'sk', who: 'self' }],
  'Agent "The Widow"': [{ t: 'A', fn: 'widow', who: 'self' }],
  'Agent Wyatt Earp': [{ t: 'A', fn: 'seNoSanity', who: 'self' }],
  'Agent Eliot Ness': [{ t: 'A', fn: 'se', who: 'self' }],
};
function cardActs(card, p) {
  const d = defOf(card);
  let a = [];
  if (card.k === 'start') {
    if (/Place or remove a Lock/.test(d.text)) a.push({ t: 'A', fn: 'lock' });
    else if (/skull or seal/.test(d.text)) a.push({ t: 'A', fn: 'sk_se', who: 'main', obl: 1 });
  } else if (card.k === 'primary') {
    a = (CARD_ACTS[d.name] || []).slice();
    // Hastur: las cartas de tus Agentes reclutados ganan calavera
    if (p && hasMythos(p, 'Hastur') && d.agent && !a.some(x => /sk/.test(x.fn))) a.push({ t: 'A', fn: 'sk', who: 'self', hastur: 1 });
  }
  return a;
}

/* ---------- utilidades ---------- */
function shuffle(arr, rng) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
const clone = o => JSON.parse(JSON.stringify(o));
const sum = a => a.reduce((x, y) => x + y, 0);
function hasMythos(p, name) { return p.mythos.some(m => D.mythos[m.g].name === name); }
function hasMythosName(p, name) { return hasMythos(p, name); }
function amtOf(def, type, p) {
  let n = 0;
  if (!def.res) return 0;
  for (const r of def.res) if (r === type) n++;
  if (type === 'inf' && p && hasMythos(p, 'William Randolph Hearst')) for (const r of def.res) if (r === 'gold') n++;
  return n;
}
function pathCost(from, to, avoid) {
  const dist = Array(NC).fill(Infinity); dist[from] = 0; const q = [from];
  while (q.length) {
    q.sort((a, b) => dist[a] - dist[b]); const u = q.shift();
    for (const [v, c] of ADJ[u]) { if (avoid && avoid(v) && v !== from) continue; if (dist[u] + c < dist[v]) { dist[v] = dist[u] + c; q.push(v); } }
  }
  return dist[to];
}

/* ---------- Game: estado, prompts, ciclo ---------- */
class Game {
  constructor(opts) {
    this.opts = Object.assign({ n: 3, solo: false, seed: 1, humans: [], mains: null, randomStart: false, rules: {} }, opts || {});
    this.opts.rules = Object.assign({ cultistVpEnd: false }, this.opts.rules);
    if (this.opts.solo) this.opts.n = 1;
    this.rng = mulberry(this.opts.seed);
    this.s = null; this.pending = null; this.gen = null; this.responses = []; this.uid = 0;
    this.logs = [];
    this.gen = this.main();
    this._advance(undefined);
  }
  /* --- control del generador --- */
  _advance(resp) {
    let r = this.gen.next(resp);
    while (!r.done) {
      const pr = r.value;
      if (pr.auto !== undefined) { r = this.gen.next(pr.auto); continue; }
      this.pending = pr; return;
    }
    this.pending = null;
  }
  respond(idxOrList) {
    if (!this.pending) return;
    this.responses.push(idxOrList);
    const pr = this.pending; this.pending = null;
    this._advance(idxOrList);
  }
  get over() { return !!(this.s && this.s.over); }
  log(t) { this.logs.push(t); if (this.s) { this.s.log.push(t); if (this.s.log.length > 400) this.s.log.shift(); } }
  mk(k, g, extra) { const c = Object.assign({ u: ++this.uid, k, g }, extra); return c; }
  /* --- prompts --- */
  *ask(p, kind, text, opts, o) {
    o = o || {};
    if (!opts.length) return o.multi ? [] : undefined;
    const pr = { k: kind, p: p === null ? -1 : p.id, text, opts, min: o.min === undefined ? 1 : o.min, max: o.max === undefined ? 1 : o.max, multi: !!o.multi, table: o.table, forced: !!o.forced };
    if (!o.multi && opts.length === 1 && !o.show && pr.min === 1) return opts[0].v;
    const r = yield pr;
    if (o.multi) return (r || []).map(i => opts[i].v);
    return opts[r === undefined ? 0 : r].v;
  }
  *info(p, text, table) { const pr = { k: 'info', p: p === null ? -1 : p.id, text, table, opts: [{ v: 1, label: 'OK' }], min: 1, max: 1 }; yield pr; }
  *yesno(p, text, o) { return yield* this.ask(p, 'yesno', text, [{ v: true, label: 'Sí' }, { v: false, label: 'No' }], Object.assign({ show: true }, o)); }

  /* --- acceso a estado --- */
  get P() { return this.s.players; }
  cur() { return this.s.players[this.s.turn]; }
  city(i) { return this.s.cities[i]; }
  isHuman(p) { return this.opts.humans.indexOf(p.id) >= 0; }

  /* ===================== SETUP ===================== */
  *setup() {
    const o = this.opts, n = o.n, solo = o.solo, rng = this.rng;
    const s = this.s = { n, solo, players: [], cities: [], row: [], mdeck: [], cache: [], cityCards: [], limbo: {}, bag: [], ritual: 0, invest: 0, removed: [], log: [], turn: 0, round: 1, over: false, end: null, endTrig: null, whateley: null, cthulhu: -1, martial: -1, tm: {}, sol: null, result: null, started: false };
    s.deepSupply = 8;
    // jugadores
    const wds = o.mains ? o.mains.slice() : shuffle(WEEKDAYS.slice(), rng).slice(0, n);
    for (let i = 0; i < n; i++) {
      const wd = wds[i];
      const p = { id: i, color: COLORS[i], wd, alleg: null, revealed: false, scoredReveal: false, hand: [], deck: [], discard: [], played: [], sup: 7, gen: 12, vp: 0, control: {}, agents: [], crypt: [], mythos: [], sanity: [], frames: 5, wh: null };
      s.players.push(p); s.limbo[i] = 0;
      const deck = [];
      for (const [g, cnt] of Object.entries(D.startDecks[wd])) for (let k = 0; k < cnt; k++) deck.push(this.mk('start', g, { wd, owner: i }));
      p.deck = shuffle(deck, rng);
      p.agents.push({ t: 'main', city: -1, rev: false });
    }
    // tablero
    for (let i = 0; i < NC; i++) s.cities.push({ cubes: {}, lock: false, ctl: null, gate: { st: null, by: null }, deck: [], pcubes: {}, plock: false, deep: 0 });
    // cartas de ciudad
    const cc = Object.keys(D.cityCardGroups).map(g => this.mk('city', g));
    s.cityCards = cc;
    // primarias
    const prim = []; for (const g of Object.keys(D.primary)) for (let k = 0; k < D.primary[g].count; k++) prim.push(this.mk('primary', g));
    shuffle(prim, rng);
    const per = solo ? 2 : (n <= 3 ? 3 : 4);
    for (let i = 0; i < NC; i++) for (let k = 0; k < per; k++) s.cities[i].deck.push(prim.pop());
    s.cache = prim; // el resto: Cache
    // Mythos
    let myth = Object.keys(D.mythos).map(g => this.mk('mythos', g));
    if (solo) myth = myth.filter(m => SOLO_MYTHOS_OUT.indexOf(D.mythos[m.g].name) < 0);
    s.mdeck = shuffle(myth, rng);
    const rowN = solo ? 2 : (n <= 3 ? 3 : 4);
    for (let i = 0; i < rowN; i++) s.row.push({ card: s.mdeck.pop(), cubes: {}, lock: false });
    // cordura: 12 locura + 6 cordura
    s.bag = shuffle([...Array(12).fill('I'), ...Array(6).fill('S')], rng);
    // fichas auxiliares
    s.locksLeft = 12;
    s.gates = 12;
    // lealtades
    if (solo) { this.P[0].alleg = 'Investigator'; }
    else {
      let pool;
      if (n <= 3) pool = ['Cultist', 'Investigator', 'Dissident Investigator', 'Dissident Cultist'];
      else pool = ['Cultist', 'Cultist', 'Investigator', 'Investigator', rng() < 0.5 ? 'Dissident Investigator' : 'Dissident Cultist'];
      shuffle(pool, rng);
      for (let i = 0; i < n; i++) this.P[i].alleg = pool.pop();
    }
    for (const p of this.P) for (let k = 0; k < 5; k++) this.draw(p, 1);
    // Modo solitario
    if (solo) this.setupSolo();
    // primeras cartas visibles: si es Agente, colocar ficha (implícito: la carta superior es la visible)
    // primer jugador
    const first = Math.floor(rng() * n);
    s.first = first; s.turn = first;
    this.log('Primer jugador: ' + this.pname(this.P[first]));
    // colocar Agentes principales, sentido antihorario
    const used = new Set();
    for (let k = 0; k < n; k++) {
      const p = this.P[(first - k + n) % n];
      let city;
      if (o.randomStart) {
        const pool = cc.filter(c => D.cityCardGroups[c.g] !== "R'lyeh").map(c => CITY_BY_NAME[D.cityCardGroups[c.g]]).filter(ci => !used.has(ci));
        city = pool[Math.floor(rng() * pool.length)];
        if (this.isHuman(p)) yield* this.info(p, `Ciudad inicial al azar para ${this.pname(p)}: ${CITIES[city].name}.`);
      } else {
        const opts = []; for (let i = 0; i < NC; i++) if (!used.has(i)) opts.push({ v: i, label: CITIES[i].name });
        city = yield* this.ask(p, 'place', `${this.pname(p)}: coloca tu Agente principal en una Ciudad sin otro Agente.`, opts);
      }
      used.add(city); p.agents[0].city = city;
      this.log(`${this.pname(p)} coloca su Agente principal en ${CITIES[city].name}.`);
    }
    if (solo) { this.s.sol.cult[0].city = CID.arkham; this.s.sol.cult[1].city = CID.nyc; }
    s.started = true;
  }
  pname(p) { return p.wd ? `${p.wd}` : 'Jugador'; }

  /* ===================== cartas / mazo ===================== */
  draw(p, n) {
    let drawn = 0;
    for (let i = 0; i < n; i++) {
      if (!p.deck.length) { if (!p.discard.length) break; p.deck = shuffle(p.discard.splice(0), this.rng); }
      p.hand.push(p.deck.pop()); drawn++;
    }
    return drawn;
  }
  handLimit(p) { return hasMythos(p, 'Henry Armitage') ? 6 : 5; }
  locate(p, card) {
    for (const z of ['hand', 'deck', 'discard', 'played']) { const i = p[z].findIndex(c => c.u === card.u); if (i >= 0) return { z, i }; }
    return null;
  }
  // quita la carta de donde esté (para reclamación/obliteración ajena)
  takeCard(p, card) {
    const l = this.locate(p, card); if (!l) return null;
    p[l.z].splice(l.i, 1);
    if (l.z === 'hand') this.draw(p, 1);
    if (l.z === 'deck') p.deck = shuffle(p.deck, this.rng);
    return l.z;
  }
  findCard(p, pred) { for (const z of ['hand', 'deck', 'discard', 'played']) { const c = p[z].find(pred); if (c) return c; } return null; }
  // Obliterar una carta que posee p (en la zona donde esté)
  obliterate(owner, card, opt) {
    opt = opt || {};
    const d = defOf(card);
    if (card.k === 'city') { // las de ciudad no se obliteran: vuelven al área de City cards
      if (owner) this.removeFromZones(owner, card);
      this.s.cityCards.push(card); return;
    }
    let zone = null;
    if (owner) { const l = this.locate(owner, card); zone = l ? l.z : null; if (l) owner[l.z].splice(l.i, 1); }
    this.s.removed.push(card);
    if (owner && zone && (zone === 'hand' || zone === 'discard')) {
      if (d.name === 'Necronomicon') { this.addVP(owner, -3); this.log(`${this.pname(owner)} pierde 3 PV (Necronomicon obliterado).`); }
      if (d.name === "R'lyeh") { this.addVP(owner, -4); this.log(`${this.pname(owner)} pierde 4 PV (R'lyeh obliterado).`); }
    }
    if (owner && opt.replace && zone === 'hand') this.draw(owner, 1);
    if (owner && opt.reshuffle && zone === 'deck') owner.deck = shuffle(owner.deck, this.rng);
    // Agente: quitar ficha
    if (card.k === 'primary' && D.primary[card.g].agent && owner) {
      const i = owner.agents.findIndex(a => a.card && a.card.u === card.u);
      if (i >= 0) { owner.agents.splice(i, 1); owner.frames++; }
    }
  }
  removeFromZones(owner, card) { const l = this.locate(owner, card); if (l) owner[l.z].splice(l.i, 1); }
  addVP(p, n) { p.vp += n; }
  // cubos
  cubesAt(loc) { return this.holder(loc).cubes || {}; }
  holder(loc) {
    if (loc.t === 'city') { const c = this.city(loc.c); return { cubes: c.cubes }; }
    if (loc.t === 'prim') { const c = this.city(loc.c); return { cubes: c.pcubes }; }
    if (loc.t === 'myth') return this.s.row[loc.i];
    return null;
  }
  nCubes(loc, pid) { return (this.holder(loc).cubes[pid] || 0); }
  addCubes(p, loc, n) { const h = this.holder(loc); n = Math.min(n, p.sup); if (n <= 0) return 0; p.sup -= n; h.cubes[p.id] = (h.cubes[p.id] || 0) + n; return n; }
  retrieveFrom(loc, pid, n) {
    const h = this.holder(loc); const have = h.cubes[pid] || 0; n = n === undefined ? have : Math.min(n, have);
    if (n <= 0) return 0; h.cubes[pid] = have - n; if (!h.cubes[pid]) delete h.cubes[pid];
    this.P[pid] && (this.P[pid].sup += n); return n;
  }
  retrieveAllOthers(loc, exceptPid) {
    const h = this.holder(loc);
    for (const k of Object.keys(h.cubes)) {
      if (k === 'c0' || k === 'c1') { continue; }
      if (+k !== exceptPid) this.retrieveFrom(loc, +k);
    }
    if (this.s.sol && !(exceptPid === 'c0' || exceptPid === 'c1')) { /* cultistas */ for (const c of ['c0', 'c1']) if (c !== exceptPid && h.cubes[c]) { this.sol_retrieve(loc, c); } }
  }
  toLimbo(loc, pid) {
    const h = this.holder(loc); const n = h.cubes[pid] || 0; if (!n) return 0;
    delete h.cubes[pid];
    this.s.limbo[pid] = (this.s.limbo[pid] || 0) + n; return n;
  }
  limboOf(pid) { return this.s.limbo[pid] || 0; }
  agentsAt(p, ci) { return p.agents.filter(a => a.city === ci); }
  allAgentsAt(ci) { const r = []; for (const p of this.P) for (const a of p.agents) if (a.city === ci) r.push({ p, a }); return r; }
  primaryAt(ci) { return this.city(ci).deck[0] || null; }
  isRevenant(a) { return !!a.rev; }
  agentName(a) { return a.t === 'main' ? 'Agente principal' : a.t === 'migo' ? 'Mi-Go' : D.primary[a.g].name.replace('Agent ', ''); }
  agentPower(a) {
    if (a.t === 'main') return D.mainPower;
    if (a.t === 'migo') return 1;
    return D.agentTokens[a.g].power;
  }
  // Influencia de Agentes en una ciudad para reclamar (+1 cada Agente, Alice +2). Mi-Go anula a los demás reclutados.
  agentInfluence(p, ci) {
    const mg = this.allAgentsAt(ci).some(x => x.a.t === 'migo');
    let n = 0;
    for (const a of p.agents) if (a.city === ci) {
      if (mg && a.t === 'rec') continue;
      if (a.t === 'rec' && D.primary[a.g].name === 'Agent Alice Ochs') n += 2; else n += 1;
    }
    return n;
  }
  blank(a, ci) { return a.t === 'rec' && this.allAgentsAt(ci).some(x => x.a.t === 'migo'); }
  agentPowerHere(p, ci) {
    let n = 0; for (const a of p.agents) if (a.city === ci) { if (this.blank(a, ci)) continue; n += this.agentPower(a); } return n;
  }
  gateCount(st) { let n = 0; for (const c of this.s.cities) if (c.gate.st === st) n++; return n; }
}

/* ===================== TURNO ===================== */
Game.prototype.main = function* () {
  yield* this.setup();
  const s = this.s;
  while (!s.over) {
    const p = this.cur();
    yield* this.playerTurn(p);
    if (s.over) break;
    if (s.solo) { yield* this.elderTurn(); if (s.over) break; }
    s.turn = (s.turn + 1) % s.n; if (s.turn === s.first) s.round++;
  }
  yield* this.finalScoring();
};

Game.prototype.resetTurn = function (p) {
  this.s.tm = { actions: 2, acted: 0, claimed: false, tesla: false, yogHand: false, disciples: false, offering: false, hoover: false, lilian: false, freeUsed: {} };
};

Game.prototype.playerTurn = function* (p) {
  const s = this.s; this.resetTurn(p);
  this.log(`— Turno de ${this.pname(p)} —`);
  while (!s.over && s.tm.actions > 0) {
    const menu = this.menu(p);
    const ch = yield* this.ask(p, 'menu', `${this.pname(p)}: elige una acción (${s.tm.actions} restantes).`, menu, { show: true });
    if (ch.t === 'pass') { this.log(`${this.pname(p)} pasa.`); break; }
    yield* this.runMenu(p, ch);
    yield* this.endCheck();
  }
  if (s.over) return;
  // 2. cartas jugadas ya están en descarte; 3. robar hasta tamaño de mano
  const lim = this.handLimit(p);
  while (p.hand.length < lim) { if (!this.draw(p, 1)) break; }
};

// Genera las opciones del menú principal
Game.prototype.menu = function (p) {
  const s = this.s, out = [];
  const act = s.tm.actions > 0;
  // free actions (no consumen acción)
  for (const c of p.hand) for (const a of cardActs(c, p)) if (a.t === 'F' && this.canAct(p, c, a)) out.push({ v: { t: 'free', card: c, act: a }, label: `GRATIS: ${defOf(c).name}`, cat: 'free' });
  for (const f of this.mythosFree(p)) out.push({ v: { t: 'mfree', f }, label: `GRATIS: ${f.label}`, cat: 'free' });
  if (act) {
    if (s.tm.acted === 0 && this.claimables(p).length) out.push({ v: { t: 'claim' }, label: 'Reclamar (1ª acción)', cat: 'claim' });
    if (this.canAddInf(p)) out.push({ v: { t: 'add' }, label: 'Añadir Influencia', cat: 'add' });
    if (this.canRetrieve(p)) out.push({ v: { t: 'retrieve' }, label: 'Recuperar Influencia', cat: 'retrieve' });
    if (this.canBuy(p)) out.push({ v: { t: 'buy' }, label: 'Comprar Influencia', cat: 'buy' });
    if (this.canTravel(p)) out.push({ v: { t: 'travel' }, label: 'Viajar', cat: 'travel' });
    if (this.canManip(p)) out.push({ v: { t: 'manip' }, label: 'Manipular Ritual/Investigación', cat: 'manip' });
    for (const c of p.hand) for (const a of cardActs(c, p)) if (a.t === 'A' && this.canAct(p, c, a)) out.push({ v: { t: 'cardact', card: c, act: a }, label: `ACCIÓN: ${defOf(c).name}`, cat: 'cardact' });
    for (const f of this.mythosActions(p)) out.push({ v: { t: 'mact', f }, label: `ACCIÓN: ${f.label}`, cat: 'cardact' });
    if (p.hand.length) out.push({ v: { t: 'discard' }, label: 'Descartar cartas', cat: 'discard' });
    if (this.canReveal(p)) out.push({ v: { t: 'reveal' }, label: 'Revelar Lealtad', cat: 'reveal' });
  }
  out.push({ v: { t: 'pass' }, label: 'Pasar / terminar turno', cat: 'pass' });
  return out;
};

Game.prototype.consume = function (p, n) { this.s.tm.actions -= (n === undefined ? 1 : n); this.s.tm.acted++; };

Game.prototype.runMenu = function* (p, ch) {
  const s = this.s;
  switch (ch.t) {
    case 'claim': { const ok = yield* this.claimAction(p); if (ok) { this.consume(p); } break; }
    case 'add': if (yield* this.addInfluence(p)) this.consume(p); break;
    case 'retrieve': if (yield* this.retrieveAction(p)) this.consume(p); break;
    case 'buy': if (yield* this.buyAction(p)) this.consume(p); break;
    case 'travel': if (yield* this.travelAction(p)) this.consume(p); break;
    case 'manip': if (yield* this.manipAction(p)) this.consume(p); break;
    case 'discard': if (yield* this.discardAction(p)) this.consume(p); break;
    case 'reveal': if (yield* this.revealAction(p)) { /* consume en cualquier caso */ } this.consume(p); break;
    case 'free': { yield* this.useCardAct(p, ch.card, ch.act, true); break; }
    case 'mfree': { yield* this.runMythosAct(p, ch.f, true); break; }
    case 'cardact': { if (yield* this.useCardAct(p, ch.card, ch.act, false)) this.consume(p); break; }
    case 'mact': { if (yield* this.runMythosAct(p, ch.f, false)) this.consume(p); break; }
  }
  this.flushPlayed(p);
};

// Mueve las cartas jugadas al descarte / obliterado y resuelve RESPONSEs
Game.prototype.flushPlayed = function (p) {
  const afterSanity = this.s.tm.afterSanity || [];
  for (const c of p.played.splice(0)) {
    if (c.obl) { c.obl = 0; this.obliterate(null, c); }
    else p.discard.push(c);
  }
};
Game.prototype.playCard = function (p, card) {
  const l = this.locate(p, card); if (!l || l.z !== 'hand') return false;
  p.hand.splice(l.i, 1); p.played.push(card); return true;
};

/* ---------- fuentes de recursos (cartas de la mano + fichas Whateley) ---------- */
Game.prototype.sources = function (p, exclude) {
  const ex = exclude || [];
  const out = [];
  for (const c of p.hand) if (ex.indexOf(c.u) < 0) out.push({ kind: 'card', card: c, u: c.u });
  if (p.wh) for (const k of ['old', 'wilbur', 'lavinia']) if (p.wh[k] === 'up') out.push({ kind: 'wh', key: k, u: 'wh_' + k });
  return out;
};
Game.prototype.srcAmt = function (p, src, type) {
  if (src.kind === 'card') return amtOf(defOf(src.card), type, p);
  const t = { old: ['inf', 3], wilbur: ['power', 2], lavinia: ['ritual+', 2] }[src.key];
  return t[0] === type ? t[1] : 0;
};
Game.prototype.totalAvail = function (p, type, exclude) { let n = 0; for (const s of this.sources(p, exclude)) n += this.srcAmt(p, s, type); return n; };
// enumera conjuntos válidos. need: número fijo (>=) ; eff: función total->efecto (modo variable)
Game.prototype.enumSets = function (p, type, o) {
  const srcs = this.sources(p, o.exclude).filter(s => this.srcAmt(p, s, type) > 0);
  const out = []; const N = srcs.length;
  const amt = srcs.map(s => this.srcAmt(p, s, type));
  if (o.need !== undefined && o.need <= 0) return [{ set: [], total: 0 }];
  for (let m = 1; m < (1 << N); m++) {
    let tot = 0; const idx = []; for (let i = 0; i < N; i++) if (m & (1 << i)) { tot += amt[i]; idx.push(i); }
    let ok = true;
    if (o.need !== undefined) {
      if (tot < o.need) continue;
      for (const i of idx) if (tot - amt[i] >= o.need) { ok = false; break; }
    } else {
      const e = o.eff(tot); if (e <= 0) continue;
      for (const i of idx) {
        const e2 = o.eff(tot - amt[i]);
        if (o.relaxOdd) { if (e2 >= e && !(tot % 2 === 1 && amt[i] === 1)) { ok = false; break; } }
        else if (e2 >= e) { ok = false; break; }
      }
    }
    if (ok) out.push({ set: idx.map(i => srcs[i]), total: tot });
  }
  return out;
};
Game.prototype.pickSources = function* (p, type, o) {
  const sets = this.enumSets(p, type, o);
  if (!sets.length) return null;
  const labels = sets.map(x => ({ v: x, label: x.set.length ? x.set.map(s => s.kind === 'card' ? defOf(s.card).name : 'Whateley:' + s.key).join(' + ') + ` (${x.total})` : '(ninguna carta)', cards: x.set.map(s => s.u) }));
  const r = yield* this.ask(p, 'cards', o.text || 'Elige las cartas a jugar.', labels, { show: !!o.show });
  return r;
};
Game.prototype.spend = function (p, set) {
  for (const s of set) {
    if (s.kind === 'wh') { p.wh[s.key] = 'down'; continue; }
    const c = s.card;
    if (!this.playCard(p, c)) continue;
    const d = defOf(c);
    if (d.name === 'TNT') c.obl = 1; // RESPONSE: se obliterará tras jugarse en una acción
    if (d.name === "R'lyeh") { this.s.tm.pendingSanity = (this.s.tm.pendingSanity || 0) + 1; }
  }
};
Game.prototype.afterResources = function* (p) {
  let n = this.s.tm.pendingSanity || 0; this.s.tm.pendingSanity = 0;
  while (n-- > 0) yield* this.sanityTest(p, { reason: "R'lyeh" });
};

/* ---------- posibilidades ---------- */
Game.prototype.canAddInf = function (p) { return p.sup > 0 && this.totalAvail(p, 'inf') > 0; };
Game.prototype.cubesOnBoard = function (p) { let n = this.limboOf(p.id); for (const c of this.s.cities) { n += c.cubes[p.id] || 0; n += c.pcubes[p.id] || 0; } for (const r of this.s.row) n += r.cubes[p.id] || 0; return n; };
Game.prototype.canRetrieve = function (p) { return this.cubesOnBoard(p) > 0 && this.totalAvail(p, 'inf') > 0; };
Game.prototype.canBuy = function (p) { return p.gen > 0 && this.totalAvail(p, 'gold') >= 2; };
Game.prototype.canTravel = function (p) { return (this.totalAvail(p, 'gold') > 0 || this.lilianFree(p)) && p.agents.some(a => this.canMoveAgent(a)); };
Game.prototype.canManip = function (p) { return ['ritual+', 'ritual-', 'invest+', 'invest-'].some(t => this.manipOK(t) && this.totalAvail(p, t) > 0); };
Game.prototype.manipOK = function (t) { const cur = t.startsWith('ritual') ? this.s.ritual : this.s.invest; return t.endsWith('+') ? cur < TRACK_END : cur > 0; };
Game.prototype.canMoveAgent = function (a) { return a.city >= 0 && a.city !== this.s.cthulhu; };

/* ---------- AÑADIR INFLUENCIA ---------- */
Game.prototype.targetOpts = function (p, o) {
  o = o || {};
  const opts = [];
  for (let i = 0; i < NC; i++) {
    if (!o.noCity) opts.push({ v: { t: 'city', c: i }, label: `Espacio de ${CITIES[i].name}` });
    if (!o.noPrim && this.primaryAt(i)) opts.push({ v: { t: 'prim', c: i }, label: `Carta: ${defOf(this.primaryAt(i)).name} (${CITIES[i].name})` });
  }
  if (!o.noMythos) this.s.row.forEach((r, i) => opts.push({ v: { t: 'myth', i }, label: `Mythos: ${D.mythos[r.card.g].name}` }));
  return opts;
};
Game.prototype.addInfluence = function* (p) {
  const tg = yield* this.ask(p, 'target', 'Añadir Influencia: elige carta o Espacio de Ciudad.', this.targetOpts(p), { show: true });
  const r = yield* this.pickSources(p, 'inf', { eff: t => Math.min(t, p.sup), text: 'Cartas con Influencia a jugar.', show: true });
  if (!r) return false;
  const n = Math.min(r.total, p.sup);
  yield* this.info(p, `Añades ${n} Influencia a ${this.locName(tg)}.`);
  this.spend(p, r.set); this.addCubes(p, tg, n); this.log(`${this.pname(p)} añade ${n} Influencia a ${this.locName(tg)}.`);
  yield* this.afterResources(p);
  yield* this.blackGoatBonus(p);
  return true;
};
// The Black Goat ONGOING: tras una acción para añadir Influencia, puedes añadir otro a una carta Primaria
Game.prototype.blackGoatBonus = function* (p) {
  if (!hasMythos(p, 'The Black Goat') || p.sup <= 0) return;
  const opts = []; for (let i = 0; i < NC; i++) if (this.primaryAt(i)) opts.push({ v: { t: 'prim', c: i }, label: `${defOf(this.primaryAt(i)).name} (${CITIES[i].name})` });
  if (!opts.length) return;
  opts.push({ v: null, label: 'No añadir' });
  const tg = yield* this.ask(p, 'target', 'The Black Goat: puedes añadir otro cubo a una carta Primaria.', opts, { show: true });
  if (tg) { this.addCubes(p, tg, 1); this.log(`${this.pname(p)} añade 1 cubo (The Black Goat).`); }
};
Game.prototype.locName = function (l) {
  if (l.t === 'city') return 'Espacio de ' + CITIES[l.c].name;
  if (l.t === 'prim') return (this.primaryAt(l.c) ? defOf(this.primaryAt(l.c)).name : 'carta') + ' (' + CITIES[l.c].name + ')';
  if (l.t === 'myth') return 'Mythos ' + (this.s.row[l.i] ? D.mythos[this.s.row[l.i].card.g].name : '');
  if (l.t === 'limbo') return 'Limbo';
  return '?';
};

/* ---------- RECUPERAR ---------- */
Game.prototype.retrieveLocs = function (p) {
  const out = [];
  if (this.limboOf(p.id) > 0) out.push({ t: 'limbo', n: this.limboOf(p.id) });
  for (let i = 0; i < NC; i++) {
    const c = this.city(i);
    if (c.cubes[p.id]) out.push({ t: 'city', c: i, n: c.cubes[p.id] });
    if (c.pcubes[p.id]) out.push({ t: 'prim', c: i, n: c.pcubes[p.id] });
  }
  this.s.row.forEach((r, i) => { if (r.cubes[p.id]) out.push({ t: 'myth', i, n: r.cubes[p.id] }); });
  return out;
};
Game.prototype.retrieveOne = function (p, loc) {
  if (loc.t === 'limbo') { if (this.s.limbo[p.id] > 0) { this.s.limbo[p.id]--; p.sup++; return true; } return false; }
  return this.retrieveFrom(loc, p.id, 1) > 0;
};
Game.prototype.retrieveAction = function* (p) {
  const avail = this.cubesOnBoard(p);
  const r = yield* this.pickSources(p, 'inf', { eff: t => Math.min(t, avail), text: 'Cartas con Influencia a jugar para recuperar.', show: true });
  if (!r) return false;
  const n = Math.min(r.total, avail);
  this.spend(p, r.set);
  yield* this.retrieveCubes(p, n, 'Recuperar');
  yield* this.afterResources(p);
  return true;
};
Game.prototype.retrieveCubes = function* (p, n, label) {
  for (let k = 0; k < n; k++) {
    const locs = this.retrieveLocs(p); if (!locs.length) break;
    const opts = locs.map(l => ({ v: l, label: `${l.t === 'limbo' ? 'Limbo' : this.locName(l)} (${l.n})` }));
    const l = yield* this.ask(p, 'retrieve', `${label}: recupera 1 cubo (${k + 1}/${n}).`, opts, { show: true });
    this.retrieveOne(p, l);
  }
  this.log(`${this.pname(p)} recupera ${n} Influencia.`);
};

/* ---------- COMPRAR ---------- */
Game.prototype.buyAction = function* (p) {
  const r = yield* this.pickSources(p, 'gold', { eff: t => Math.min(Math.floor(t / 2), p.gen), relaxOdd: true, text: 'Cartas con oro a jugar para comprar Influencia (2 oro = 1 cubo).', show: true });
  if (!r) return false;
  const n = Math.min(Math.floor(r.total / 2), p.gen);
  yield* this.info(p, `Compras ${n} cubo(s) de Influencia con ${r.total} de oro${r.total - 2 * n > 0 ? ' (el sobrante se pierde)' : ''}.`);
  this.spend(p, r.set); p.gen -= n; p.sup += n; this.log(`${this.pname(p)} compra ${n} Influencia.`);
  yield* this.afterResources(p);
  return true;
};

/* ---------- VIAJAR ---------- */
Game.prototype.lilianFree = function (p) { return !this.s.tm.lilian && p.agents.some(a => a.t === 'rec' && D.primary[a.g].name === 'Agent Lilian La France'); };
Game.prototype.travelAction = function* (p) {
  let gold = this.totalAvail(p, 'gold'); let spent = 0; const plan = []; const moved = new Set();
  let lilianUsed = false;
  while (true) {
    const opts = [{ v: null, label: plan.length ? 'Terminar movimientos' : 'Cancelar' }];
    p.agents.forEach((a, ai) => {
      if (moved.has(ai) || !this.canMoveAgent(a)) return;
      for (let c = 0; c < NC; c++) {
        if (c === a.city || c === this.s.cthulhu) continue;
        const cost = pathCost(a.city, c, v => v === this.s.cthulhu);
        let free = false, eff = cost;
        if (!lilianUsed && this.lilianFree(p) && a.t === 'rec' && D.primary[a.g].name === 'Agent Lilian La France' && ADJ[a.city].some(x => x[0] === c)) { eff = 0; free = true; }
        if (cost === Infinity || spent + eff > gold) continue;
        opts.push({ v: { ai, c, cost: eff, free }, label: `${this.agentName(a)}: ${CITIES[a.city].name} → ${CITIES[c].name} (${free ? 'gratis' : eff + ' oro'})` });
      }
    });
    if (opts.length === 1) break;
    const ch = yield* this.ask(p, 'travel', `Viajar: elige movimiento (oro usado ${spent}/${gold}).`, opts, { show: true });
    if (!ch) break;
    plan.push(ch); moved.add(ch.ai); spent += ch.cost; if (ch.free) lilianUsed = true;
  }
  if (!plan.length) return false;
  let r = { set: [], total: 0 };
  if (spent > 0) { r = yield* this.pickSources(p, 'gold', { need: spent, text: `Cartas con oro para pagar ${spent}.` }); if (!r) return false; }
  this.spend(p, r.set);
  for (const m of plan) {
    const a = p.agents[m.ai]; const from = a.city; a.city = m.c;
    this.log(`${this.pname(p)} mueve ${this.agentName(a)}: ${CITIES[from].name} → ${CITIES[m.c].name}.`);
    if (m.free) this.s.tm.lilian = true;
  }
  yield* this.afterResources(p);
  return true;
};

/* ---------- MANIPULAR RITUAL / INVESTIGACIÓN ---------- */
Game.prototype.manipAction = function* (p) {
  const opts = [];
  for (const t of ['ritual+', 'ritual-', 'invest+', 'invest-']) if (this.manipOK(t) && this.totalAvail(p, t) > 0) opts.push({ v: t, label: { 'ritual+': 'Subir Ritual', 'ritual-': 'Bajar Ritual', 'invest+': 'Subir Investigación', 'invest-': 'Bajar Investigación' }[t] });
  const t = yield* this.ask(p, 'manip', 'Manipular: elige pista y dirección.', opts, { show: true });
  const cur = () => t.startsWith('ritual') ? this.s.ritual : this.s.invest;
  const room = t.endsWith('+') ? TRACK_END - cur() : cur();
  const r = yield* this.pickSources(p, t, { eff: x => Math.min(x, room), text: 'Cartas a jugar.', show: true });
  if (!r) return false;
  const n = Math.min(r.total, room);
  this.spend(p, r.set);
  if (t.startsWith('ritual')) this.s.ritual += t.endsWith('+') ? n : -n; else this.s.invest += t.endsWith('+') ? n : -n;
  this.log(`${this.pname(p)} ${t.endsWith('+') ? 'sube' : 'baja'} ${t.startsWith('ritual') ? 'Ritual' : 'Investigación'} ${n}.`);
  this.checkTrackEnd();
  yield* this.afterResources(p);
  return true;
};
Game.prototype.checkTrackEnd = function () {
  if (this.s.ritual >= TRACK_END) this.trigger('Pista de Ritual en la última casilla');
  if (this.s.invest >= TRACK_END) this.trigger('Pista de Investigación en la última casilla');
};
Game.prototype.trigger = function (why) { if (!this.s.endTrig) { this.s.endTrig = why; this.log('FIN DE PARTIDA: ' + why); } };
Game.prototype.endCheck = function* () { if (this.s.endTrig && !this.s.over) { this.s.over = true; } };

/* ---------- DESCARTAR ---------- */
Game.prototype.discardAction = function* (p) {
  const opts = p.hand.map(c => ({ v: c, label: defOf(c).name }));
  const sel = yield* this.ask(p, 'discard', 'Descartar: elige las cartas de tu mano a descartar (puedes elegir 0 para cancelar).', opts, { multi: true, min: this.isHuman(p) ? 0 : 1, max: opts.length, show: true });
  if (!sel.length) return false;
  for (const c of sel) { const l = this.locate(p, c); if (l && l.z === 'hand') { p.hand.splice(l.i, 1); p.discard.push(c); } }
  this.log(`${this.pname(p)} descarta ${sel.length} carta(s).`);
  return true;
};

/* ===================== RECLAMAR ===================== */
Game.prototype.lockedAt = function (loc) {
  if (loc.t === 'city') return this.city(loc.c).lock;
  if (loc.t === 'prim') return this.city(loc.c).plock;
  return this.s.row[loc.i].lock;
};
Game.prototype.setLock = function (loc, v) {
  if (loc.t === 'city') this.city(loc.c).lock = v; else if (loc.t === 'prim') this.city(loc.c).plock = v; else this.s.row[loc.i].lock = v;
  this.s.locksLeft += v ? -1 : 1;
};
Game.prototype.agentCount = function (p) { return p.agents.length; };
Game.prototype.cultistAt = function (ci) {
  const sol = this.s.sol; if (!sol) return false;
  return sol.cult.some(c => c.city === ci && !c.revealed);
};
// Influencia total de cada jugador (y cultistas) en loc, para reclamar
Game.prototype.influenceTotals = function (loc) {
  const h = this.holder(loc); const tot = {};
  for (const k of Object.keys(h.cubes)) tot[k] = h.cubes[k];
  if (loc.t === 'city' || loc.t === 'prim') for (const p of this.P) { const a = this.agentInfluence(p, loc.c); if (a) tot[p.id] = (tot[p.id] || 0) + a; }
  return tot;
};
Game.prototype.claimOK = function (p, loc, o) {
  o = o || {};
  if (!o.noInfluence) {
    if (this.nCubes(loc, p.id) < 1) return false;
    const tot = this.influenceTotals(loc); const mine = tot[p.id] || 0;
    let best = 0; for (const k of Object.keys(tot)) if (String(k) !== String(p.id)) best = Math.max(best, tot[k]);
    const dagon = hasMythos(p, 'Dagon');
    if (!(mine > best || (dagon && mine === best && mine > 0))) return false;
  }
  if (this.lockedAt(loc) && !hasMythos(p, 'Nyarlathotep') && !o.ignoreLock) return false;
  if (loc.t === 'city') {
    const c = this.city(loc.c); if (c.ctl === p.id) return false;
    if (this.cultistAt(loc.c) && this.s.solo) return false;
    if (!this.cityCardFor(loc.c, p)) return false;
  }
  if (loc.t === 'prim') {
    const card = this.primaryAt(loc.c); if (!card) return false;
    if (this.cultistAt(loc.c)) return false;
    if (D.primary[card.g].agent && this.agentCount(p) >= 6) return false;
  }
  if (loc.t === 'myth') {
    const card = this.s.row[loc.i].card; if (D.mythos[card.g].name === 'Mi-Go' && this.agentCount(p) >= 6) return false;
  }
  return true;
};
Game.prototype.claimables = function (p, o) {
  const out = [];
  for (let i = 0; i < NC; i++) {
    for (const t of ['city', 'prim']) { const loc = { t, c: i }; if (this.claimOK(p, loc, o)) out.push(loc); }
  }
  this.s.row.forEach((r, i) => { const loc = { t: 'myth', i }; if (this.claimOK(p, loc, o)) out.push(loc); });
  return out;
};
Game.prototype.claimLabel = function (loc) {
  if (loc.t === 'city') return `Ciudad ${CITIES[loc.c].name} (valor ${CITIES[loc.c].control})`;
  return this.locName(loc);
};
Game.prototype.claimAction = function* (p) {
  const c = this.claimables(p);
  const opts = c.map(l => ({ v: l, label: this.claimLabel(l) }));
  if (this.isHuman(p)) opts.push({ v: null, label: 'Cancelar' });
  const loc = yield* this.ask(p, 'claim', 'Reclamar: elige qué reclamar.', opts, { show: true });
  if (!loc) return false;
  const tot = this.influenceTotals(loc);
  const tbl = Object.keys(tot).map(k => `${isNaN(+k) ? 'Cultista ' + k.slice(1) : this.pname(this.P[+k])}: ${tot[k]}`).join('  |  ');
  yield* this.info(p, `Reclamas ${this.claimLabel(loc)}. Influencia (con Agentes): ${tbl}.`);
  yield* this.doClaim(p, loc, {});
  return true;
};
Game.prototype.cityCardFor = function (ci, p) {
  const nm = CITIES[ci].name;
  let c = this.s.cityCards.find(x => D.cityCardGroups[x.g] === nm);
  if (c) return { card: c, from: null };
  for (const q of this.P) { const f = this.findCard(q, x => x.k === 'city' && D.cityCardGroups[x.g] === nm); if (f) return { card: f, from: q }; }
  return null;
};
Game.prototype.gainTesla = function (p) {
  const s = this.s;
  if (hasMythos(p, 'Nikola Tesla') && !s.tm.tesla) { s.tm.tesla = true; s.tm.actions++; this.log(`${this.pname(p)} gana 1 acción (Nikola Tesla).`); }
};
Game.prototype.revealNext = function (ci, p) {
  // la carta superior salió: se revela la siguiente. Si era la última: Ritual +2 y 1 Mythos a la fila
  const c = this.city(ci);
  this.dropPlock(ci);
  if (!c.deck.length) {
    this.s.ritual = Math.min(TRACK_END, this.s.ritual + 2);
    this.log(`Mazo de ${CITIES[ci].name} agotado: Ritual +2 y se añade una carta Mythos.`);
    this.addMythosToRow(1);
    this.checkTrackEnd();
  }
};
Game.prototype.dropPlock = function (ci) { const c = this.city(ci); if (c.plock) { c.plock = false; this.s.locksLeft++; } };
Game.prototype.addMythosToRow = function (n) {
  for (let i = 0; i < n; i++) { if (!this.s.mdeck.length) break; this.s.row.push({ card: this.s.mdeck.pop(), cubes: {}, lock: false }); }
};
Game.prototype.doClaim = function* (p, loc, o) {
  const s = this.s; o = o || {};
  const who = o.who || p;
  if (this.isHuman(p) && !o.noInfluence) {
    const rows = [['Jugador', 'Cubos de Influencia'].concat(loc.t === 'prim' || loc.t === 'city' ? ['Influencia de Agentes', 'Total'] : [])];
    for (const q of this.P) { const cu = this.nCubes(loc, q.id); const ai = (loc.t === 'prim' || loc.t === 'city') ? this.agentInfluence(q, loc.c) : 0; rows.push([this.pname(q), cu].concat(loc.t === 'prim' || loc.t === 'city' ? [ai, cu + ai] : [])); }
    yield* this.info(p, `Reclamación: ${this.locName(loc)}. Los cubos propios van al Limbo y los demás se recuperan.`, rows);
  }
  // paso 1: cubos
  let dagonTo = null;
  if (loc.t === 'myth' && D.mythos[s.row[loc.i].card.g].name === 'Dagon' && !o.noInfluence) {
    const n = this.nCubes(loc, p.id);
    if (n > 0) {
      const opts = this.targetOpts(p, { noMythos: true }); // carta Primaria o Espacio de Ciudad
      dagonTo = yield* this.ask(p, 'target', 'Dagon: en lugar de enviarlos al Limbo, añade los cubos a una carta Primaria o Espacio de Ciudad.', opts, { show: true });
    }
  }
  if (!o.noInfluence) {
    if (dagonTo) { const n = this.nCubes(loc, p.id); const h = this.holder(loc); delete h.cubes[p.id]; const h2 = this.holder(dagonTo); h2.cubes[p.id] = (h2.cubes[p.id] || 0) + n; this.log(`Dagon: ${n} cubo(s) a ${this.locName(dagonTo)}.`); }
    else this.toLimbo(loc, p.id);
    this.retrieveAllOthers(loc, p.id);
  } else if (!o.keepCubes) {
    // reclamaciones por efecto: los cubos de los demás siguen? (no se mueven)
  }
  if (this.lockedAt(loc)) { this.setLock(loc, false); this.log('Se retira el Lock al reclamar (Nyarlathotep).'); }
  s.tm.claimed = true;
  let sanity = false;
  if (loc.t === 'prim') sanity = yield* this.claimPrimary(p, loc.c, o);
  else if (loc.t === 'city') yield* this.claimCity(p, loc.c, o);
  else sanity = yield* this.claimMythos(p, loc.i, o);
  // Nikola Tesla: 1ª reclamación de cada turno
  if (!s.sol || true) this.gainTesla(p);
  yield* this.silverKey(p, o);
  if (sanity && !o.noSanity) yield* this.sanityTest(p, { reason: 'reclamar' });
  return true;
};
Game.prototype.claimPrimary = function* (p, ci, o) {
  const s = this.s, c = this.city(ci);
  const card = c.deck.shift(); const d = D.primary[card.g];
  this.log(`${this.pname(p)} reclama ${d.name} en ${CITIES[ci].name}.`);
  if (o.toHand) p.hand.push(card); else if (o.toDiscardOf) o.toDiscardOf.discard.push(card); else p.discard.push(card);
  if (d.agent) {
    p.agents.push({ t: 'rec', g: card.g, city: o.placeAt !== undefined ? o.placeAt : ci, rev: false, card }); p.frames--;
    if (o.placeAny) { /* Silver Key / Hastur: se coloca después */ }
  }
  this.revealNext(ci, p);
  if (d.name === 'Necronomicon') { this.addVP(p, 3); this.log(`${this.pname(p)} gana 3 PV (Necronomicon).`); }
  yield* this.claimEffectPrimary(p, card, d, ci);
  return !!d.sanity;
};
Game.prototype.claimCity = function* (p, ci, o) {
  const s = this.s, c = this.city(ci);
  const prevCtl = c.ctl; const cv = CITIES[ci].control;
  const res = this.cityCardFor(ci, p);
  // el jugador que pierde el control
  if (typeof prevCtl === 'string') { if (s.sol) s.sol.elderVP -= cv; this.log(`El Elder One pierde el control de ${CITIES[ci].name} (-${cv} PV).`); }
  else if (prevCtl !== null && prevCtl !== undefined) { const q = this.P[prevCtl]; delete q.control[ci]; this.addVP(q, -cv); this.log(`${this.pname(q)} pierde el control de ${CITIES[ci].name} (-${cv} PV).`); }
  c.ctl = p.id; p.control[ci] = true; this.addVP(p, cv);
  this.log(`${this.pname(p)} toma el control de ${CITIES[ci].name} (+${cv} PV).`);
  if (res.from) { this.takeCard(res.from, res.card); } else { s.cityCards.splice(s.cityCards.indexOf(res.card), 1); }
  if (o.toHand) p.hand.push(res.card); else p.discard.push(res.card);
};
Game.prototype.claimMythos = function* (p, i, o) {
  const s = this.s; const r = s.row[i]; const card = r.card; const d = D.mythos[card.g];
  s.row.splice(i, 1);
  if (s.solo && !s.row.length) this.addMythosToRow(1);
  p.mythos.push(card);
  this.log(`${this.pname(p)} reclama el Mythos ${d.name}.`);
  yield* this.claimEffectMythos(p, card, d);
  return !!d.sanity;
};

/* ---------- efectos CLAIM ---------- */
Game.prototype.claimEffectPrimary = function* (p, card, d, ci) {
  switch (d.name) {
    case 'Saboteur': {
      // mover hasta 2 cubos de una carta/Espacio al Limbo; colocar esta carta en el descarte de otro jugador
      const locs = []; for (let i = 0; i < NC; i++) { const c = this.city(i); if (Object.keys(c.cubes).length) locs.push({ t: 'city', c: i }); if (Object.keys(c.pcubes).length && this.primaryAt(i)) locs.push({ t: 'prim', c: i }); }
      this.s.row.forEach((r, i) => { if (Object.keys(r.cubes).length) locs.push({ t: 'myth', i }); });
      let moved = 0;
      while (moved < 2 && locs.length) {
        const opts = locs.map(l => ({ v: l, label: this.locName(l) })); opts.push({ v: null, label: 'Terminar' });
        const l = yield* this.ask(p, 'target', `Saboteur: mueve cubos al Limbo (${moved}/2).`, opts, { show: true });
        if (!l) break;
        const h = this.holder(l); const keys = Object.keys(h.cubes);
        const o2 = keys.map(k => ({ v: k, label: `${isNaN(+k) ? 'Cultista' : this.pname(this.P[+k])}: ${h.cubes[k]}` }));
        const k = yield* this.ask(p, 'target', 'Saboteur: ¿de qué jugador?', o2, { show: true });
        h.cubes[k]--; if (!h.cubes[k]) delete h.cubes[k];
        this.s.limbo[k] = (this.s.limbo[k] || 0) + 1; moved++;
        if (!Object.keys(h.cubes).length) locs.splice(locs.findIndex(x => x.t === l.t && x.c === l.c && x.i === l.i), 1);
      }
      if (!this.s.solo) {
        const others = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: this.pname(q) }));
        const q = yield* this.ask(p, 'target', 'Saboteur: coloca esta carta en el descarte de otro jugador.', others, { show: true });
        const l = this.locate(p, card); if (l) p[l.z].splice(l.i, 1); q.discard.push(card);
      }
      break;
    }
    case 'Dimensional Anomaly': {
      // obliterar todas las cartas Primarias bajo esta carta (resto del mazo de la Ciudad)
      const c = this.city(ci);
      const gone = c.deck.splice(0); for (const g of gone) this.s.removed.push(g); this.dropPlock(ci);
      if (gone.length) this.log(`Dimensional Anomaly: se obliteran ${gone.length} carta(s) Primarias de ${CITIES[ci].name}.`);
      this.addMythosToRow(1);
      break;
    }
    case 'Deep Ones': {
      const opts = []; for (let i = 0; i < NC; i++) opts.push({ v: i, label: CITIES[i].name });
      const n = Math.min(4, this.s.deepSupply);
      const city = yield* this.ask(p, 'place', `Deep Ones: coloca ${n} fichas Deep One en un Espacio de Ciudad.`, opts, { show: true });
      this.city(city).deep += n; this.s.deepSupply -= n; this.log(`${n} Deep Ones en ${CITIES[city].name}.`);
      break;
    }
    case 'Revenants': {
      const m = p.agents.find(a => a.t === 'main'); if (m) { m.rev = true; this.log(`${this.pname(p)} convierte a su Agente principal en Revenant.`); }
      break;
    }
    case 'Strange Aeons': {
      if (this.city(CID.arkham).ctl !== p.id && this.cityCardFor(CID.arkham, p)) {
        yield* this.claimCity(p, CID.arkham, { toHand: true });
        this.gainTesla(p);
      }
      break;
    }
  }
};
Game.prototype.claimEffectMythos = function* (p, card, d) {
  const s = this.s;
  switch (d.name) {
    case 'Randolph Carter': this.addMythosToRow(3); this.s.ritual = Math.min(TRACK_END, this.s.ritual + 1); this.checkTrackEnd(); break;
    case 'Henry Armitage': this.s.invest = Math.min(TRACK_END, this.s.invest + 1); this.checkTrackEnd(); break;
    case 'Yog-Sothoth': s.tm.actions++; this.log(`${this.pname(p)} gana 1 acción (Yog-Sothoth).`); break;
    case 'The Black Goat': if (p.gen > 0) { p.gen--; p.sup++; } break;
    case 'Lost City': {
      const r = this.s.cityCards.find(x => D.cityCardGroups[x.g] === "R'lyeh");
      if (r) { this.s.cityCards.splice(this.s.cityCards.indexOf(r), 1); p.discard.push(r); }
      this.addVP(p, 4); this.log(`${this.pname(p)} reclama R'lyeh y gana 4 PV.`);
      break;
    }
    case 'Danvers State Hospital': {
      const mine = p.sanity.indexOf('I');
      const opts = [];
      if (mine >= 0 && this.s.bag !== null) opts.push({ v: 'ret', label: 'Devolver una ficha de locura de tu zona a la bolsa' });
      for (const q of this.P) opts.push({ v: q, label: 'Obligar a ' + this.pname(q) + ' a hacer una prueba de cordura' });
      const ch = yield* this.ask(p, 'choice', 'Danvers State Hospital: elige.', opts, { show: true });
      if (ch === 'ret') { p.sanity.splice(mine, 1); s.bag.push('I'); shuffle(s.bag, this.rng); this.log('Una ficha de locura vuelve a la bolsa.'); }
      else yield* this.sanityTest(ch, { reason: 'Danvers' });
      break;
    }
    case 'Cthulhu': yield* this.claimCthulhu(p); break;
    case 'Mi-Go': {
      const opts = []; for (let i = 0; i < NC; i++) if (i !== this.s.cthulhu) opts.push({ v: i, label: CITIES[i].name });
      const city = yield* this.ask(p, 'place', 'Mi-Go: coloca la ficha en un Espacio de Ciudad.', opts, { show: true });
      p.agents.push({ t: 'migo', city, rev: false }); p.frames--; this.log(`Mi-Go en ${CITIES[city].name}.`);
      break;
    }
    case 'The Whateleys': p.wh = { old: 'up', wilbur: 'up', lavinia: 'up' }; break;
    case 'Nyarlathotep': {
      for (let k = 0; k < 2; k++) {
        if (s.locksLeft <= 0) break;
        const opts = this.lockTargets(false);
        if (!opts.length) break;
        const l = yield* this.ask(p, 'target', `Nyarlathotep: coloca un Lock (${k + 1}/2).`, opts, { show: true });
        this.setLock(l, true); this.log(`Lock en ${this.locName(l)}.`);
      }
      break;
    }
    case 'William Randolph Hearst': {
      const t = yield* this.ask(p, 'choice', 'William Randolph Hearst: elige.', [{ v: 'i', label: 'Investigación +2' }, { v: 'r', label: 'Ritual +2' }], { show: true });
      if (t === 'i') this.s.invest = Math.min(TRACK_END, this.s.invest + 2); else this.s.ritual = Math.min(TRACK_END, this.s.ritual + 2);
      this.checkTrackEnd(); break;
    }
    case 'Ceremony': {
      const top = []; for (let i = 0; i < 3 && s.mdeck.length; i++) top.push(s.mdeck.pop());
      // Ceremony se obliterará
      const idx = p.mythos.indexOf(card); if (idx >= 0) p.mythos.splice(idx, 1); s.removed.push(card);
      if (top.length) {
        const opts = top.map(c => ({ v: c, label: D.mythos[c.g].name }));
        const pick = yield* this.ask(p, 'choice', 'Ceremony: elige 1 de las 3 cartas Mythos para reclamar.', opts, { show: true });
        for (const c of top) if (c !== pick) s.removed.push(c);
        p.mythos.push(pick); this.log(`${this.pname(p)} reclama ${D.mythos[pick.g].name} (Ceremony).`);
        yield* this.claimEffectMythos(p, pick, D.mythos[pick.g]);
        if (D.mythos[pick.g].sanity) yield* this.sanityTest(p, { reason: 'Ceremony' });
      }
      // Ritual+ o Investigación+, la que esté más baja; empate: elige
      let t;
      if (s.ritual < s.invest) t = 'r'; else if (s.invest < s.ritual) t = 'i';
      else t = yield* this.ask(p, 'choice', 'Ceremony: empate, elige pista.', [{ v: 'r', label: 'Ritual +1' }, { v: 'i', label: 'Investigación +1' }], { show: true });
      if (t === 'r') s.ritual = Math.min(TRACK_END, s.ritual + 1); else s.invest = Math.min(TRACK_END, s.invest + 1);
      this.checkTrackEnd(); break;
    }
    case 'Hastur': {
      const rev = []; let found = null;
      while (s.cache.length) { const c = s.cache.pop(); if (D.primary[c.g].agent) { found = c; break; } rev.push(c); }
      for (const c of rev) s.removed.push(c);
      if (rev.length) this.log(`Hastur: se obliteran ${rev.length} carta(s) del Cache.`);
      if (found && this.agentCount(p) < 6) {
        const opts = []; for (let i = 0; i < NC; i++) if (i !== this.s.cthulhu) opts.push({ v: i, label: CITIES[i].name });
        const city = yield* this.ask(p, 'place', `Hastur: reclamas a ${D.primary[found.g].name}. Colócalo en un Espacio de Ciudad.`, opts, { show: true });
        p.discard.push(found); p.agents.push({ t: 'rec', g: found.g, city, rev: false, card: found }); p.frames--;
        this.log(`Hastur: ${D.primary[found.g].name} reclamado y colocado en ${CITIES[city].name}.`);
      } else if (found) s.removed.push(found);
      break;
    }
    case 'Carl Jung': {
      if (!s.solo) {
        const opts = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: 'Dar a ' + this.pname(q) })); opts.push({ v: null, label: 'Quedártela' });
        const q = yield* this.ask(p, 'choice', 'Carl Jung: puedes darle esta carta a otro jugador.', opts, { show: true });
        if (q) { p.mythos.splice(p.mythos.indexOf(card), 1); q.mythos.push(card); }
      }
      break;
    }
    case 'Pandemonium': {
      const opts = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: 'Dar a ' + this.pname(q) }));
      if (opts.length) { const q = yield* this.ask(p, 'choice', 'Pandemonium: da esta carta a otro jugador.', opts, { show: true }); p.mythos.splice(p.mythos.indexOf(card), 1); q.mythos.push(card); }
      break;
    }
    case 'Imposter': p.imposter = true; this.log(`${this.pname(p)} coloca su carta de Lealtad bajo Imposter.`); break;
  }
};
Game.prototype.claimCthulhu = function* (p) {
  const s = this.s;
  const opts = []; for (let i = 0; i < NC; i++) opts.push({ v: i, label: CITIES[i].name });
  const ci = yield* this.ask(p, 'place', 'Cthulhu: coloca la miniatura en un Espacio de Ciudad.', opts, { show: true });
  s.cthulhu = ci; const c = this.city(ci);
  // mover todos los cubos de esa Ciudad y de su carta Primaria al Limbo
  for (const loc of [{ t: 'city', c: ci }, { t: 'prim', c: ci }]) { const h = this.holder(loc); for (const k of Object.keys(h.cubes)) this.toLimbo(loc, isNaN(+k) ? k : +k); }
  // obliterar Agentes reclutados, Deep Ones y cartas Primarias de la Ciudad
  for (const q of this.P) for (let i = q.agents.length - 1; i >= 0; i--) { const a = q.agents[i]; if (a.city === ci && a.t === 'rec') { this.obliterate(q, a.card); } else if (a.city === ci && a.t === 'migo') { /* Mi-Go no se puede obliterar */ } }
  this.s.deepSupply += 0; c.deep = 0;
  const gone = c.deck.splice(0); for (const g of gone) s.removed.push(g); this.dropPlock(ci);
  if (gone.length) { this.log(`Cthulhu: se obliteran las cartas Primarias de ${CITIES[ci].name}.`); }
  // mover todos los Agentes principales a una Ciudad adyacente a elección
  const adj = ADJ[ci].map(x => x[0]);
  for (const q of this.P) for (const a of q.agents) if (a.city === ci && a.t === 'main') {
    const o2 = adj.map(i => ({ v: i, label: CITIES[i].name }));
    a.city = yield* this.ask(p, 'place', `Cthulhu: mueve el Agente principal de ${this.pname(q)} a una Ciudad adyacente.`, o2, { show: true });
  }
  if (c.ctl !== null && c.ctl !== undefined) { const q = this.P[c.ctl]; delete q.control[ci]; this.addVP(q, -CITIES[ci].control); c.ctl = null; this.log(`${this.pname(q)} pierde el control de ${CITIES[ci].name}.`); }
  this.log(`Cthulhu se alza en ${CITIES[ci].name}.`);
};
Game.prototype.lockTargets = function (removing) {
  const out = [];
  for (let i = 0; i < NC; i++) {
    const c = this.city(i);
    if (!!c.lock === removing) out.push({ t: 'city', c: i });
    if (this.primaryAt(i) && !!c.plock === removing) out.push({ t: 'prim', c: i });
  }
  this.s.row.forEach((r, i) => { if (!!r.lock === removing) out.push({ t: 'myth', i }); });
  return out.map(l => ({ v: l, label: this.locName(l) }));
};
// Silver Key: tras realizar una acción de reclamar
Game.prototype.silverKey = function* (p, o) {
  if (!hasMythos(p, 'Silver Key') || o.noSilver) return;
  const s = this.s; if (!s.cache.length) return;
  const card = s.cache.pop(); const d = D.primary[card.g];
  const opts = [{ v: 'obl', label: `Obliterar ${d.name}` }, { v: 'claim', label: `Reclamar ${d.name} sin prueba de cordura` }];
  if (d.agent && this.agentCount(p) >= 6) opts.pop();
  const ch = yield* this.ask(p, 'choice', `Silver Key: carta superior del Cache: ${d.name}.`, opts, { show: true });
  if (ch === 'obl') { s.removed.push(card); return; }
  p.discard.push(card); this.log(`Silver Key: ${this.pname(p)} reclama ${d.name} del Cache.`);
  if (d.agent) {
    const o2 = []; for (let i = 0; i < NC; i++) if (i !== s.cthulhu) o2.push({ v: i, label: CITIES[i].name });
    const city = yield* this.ask(p, 'place', 'Silver Key: coloca al Agente en un Espacio de Ciudad.', o2, { show: true });
    p.agents.push({ t: 'rec', g: card.g, city, rev: false, card }); p.frames--;
  }
  if (d.name === 'Necronomicon') this.addVP(p, 3);
  yield* this.claimEffectPrimary(p, card, d, 0);
};

/* ===================== ACCIONES DE CARTA ===================== */
Game.prototype.effAlleg = function (p) {
  const a = p.alleg;
  if (!p.imposter) return a;
  return { 'Cultist': 'Investigator', 'Investigator': 'Cultist', 'Dissident Investigator': 'Dissident Cultist', 'Dissident Cultist': 'Dissident Investigator' }[a];
};
Game.prototype.isCultistSide = function (p) { return this.effAlleg(p) === 'Cultist'; };
Game.prototype.performers = function (p, card, act) {
  const ag = p.agents.filter(a => a.city >= 0 && !this.blank(a, a.city));
  if (act.who === 'self') return ag.filter(a => a.card && a.card.u === card.u);
  if (act.who === 'main') return ag.filter(a => a.t === 'main');
  return ag;
};
// ---- comprobaciones de viabilidad ----
Game.prototype.canPayPower = function (p, ci, need, ex) { return this.agentPowerHere(p, ci) + this.totalAvail(p, 'power', ex) >= need; };
Game.prototype.canSealHere = function (p, a, ex) { const c = this.city(a.city); return c.gate.st === null && this.canPayPower(p, a.city, CITIES[a.city].gate, ex); };
Game.prototype.killTargets = function (p, a, o) {
  o = o || {}; const out = [];
  for (const q of this.P) {
    if (q.id === p.id) continue;
    q.agents.forEach((t, ti) => {
      if (t.city < 0) return;
      if (!o.any && t.city !== a.city) return;
      if (t.t === 'migo') return;
      if (t.t === 'rec' && D.primary[t.g].name === 'Agent Harry Houdini') return;
      if (t.rev && !hasMythos(p, 'Hastur')) return;
      if (t.t === 'main') { if (q.agents.length > 1 || q.vp < 5 || (q.revealed && this.isCultistSide(q))) return; }
      out.push({ q, t, ti });
    });
  }
  if (this.s.sol) for (const cu of this.s.sol.cult) if (!cu.revealed && (o.any || cu.city === a.city)) out.push({ q: null, cu });
  return out;
};
Game.prototype.canKill = function (p, a, ex, o) {
  const tg = this.killTargets(p, a, o); if (!tg.length) return false;
  if (o && o.free0) return true;
  return tg.some(t => this.canPayPower(p, o && o.any ? (t.t ? t.t.city : t.cu.city) : a.city, CITIES[o && o.any ? (t.t ? t.t.city : t.cu.city) : a.city].control, ex));
};
Game.prototype.canAct = function (p, card, act) {
  const ex = [card.u];
  const fn = act.fn;
  const per = fn === 'shoggoth' ? [] : (['sk_se', 'sk_pr', 'se_pr', 'sk', 'se', 'seNoSanity', 'otherGate', 'isabella', 'nelson', 'adsila', 'lachlan', 'moses', 'widow'].indexOf(fn) >= 0 ? this.performers(p, card, act) : null);
  switch (fn) {
    case 'sk_se': case 'sk_pr': case 'se_pr': case 'sk': case 'se': case 'seNoSanity': case 'otherGate': case 'isabella': case 'nelson': case 'adsila': case 'lachlan': case 'moses': case 'widow': {
      const wantSk = /sk|isabella|adsila|widow/.test(fn), wantSe = /se|pr|isabella|nelson|lachlan|moses|otherGate/.test(fn);
      return per.some(a => (wantSk && this.canKill(p, a, ex)) || (wantSe && this.canSealHere(p, a, ex)) ||
        (fn === 'nelson' && this.lockTargets(true).length) || (fn === 'adsila' && this.lockTargets(true).length && this.s.locksLeft >= 0) || (fn === 'lachlan' && this.limboOf(p.id) > 0) || (fn === 'moses' && p.sanity.indexOf('I') >= 0));
    }
    case 'shoggoth': return this.P.some(q => q.id !== p.id && q.agents.some(t => t.city >= 0 && t.t !== 'migo' && !(t.t === 'rec' && D.primary[t.g].name === 'Agent Harry Houdini') && (!t.rev || hasMythos(p, 'Hastur')) && !(t.t === 'main' && (q.agents.length > 1 || q.vp < 5 || (q.revealed && this.isCultistSide(q)))))) || (this.s.sol && this.s.sol.cult.some(c => !c.revealed));
    case 'lock': return this.s.locksLeft > 0 || this.lockTargets(true).length > 0;
    case 'eldersign': return this.s.locksLeft > 0 || this.lockTargets(true).length > 0;
    case 'draw2': case 'wallstreet': return p.deck.length + p.discard.length > 0;
    case 'freemasons': return p.hand.length > 1;
    case 'propaganda': return p.gen > 0 || p.sup > 0;
    case 'roadster': return p.agents.some(a => this.canMoveAgent(a));
    case 'martial': return Object.keys(p.control).length > 0;
    case 'secretOrder': return this.limboOf(p.id) > 0 || this.s.ritual < TRACK_END || this.s.invest < TRACK_END;
    case 'daiyu': return this.limboOf(p.id) > 0 && this.s.row.length > 0 && !!this.performers(p, card, act).length;
    case 'corruption': return this.corruptionOpts(p).length > 0;
    case 'nightgaunt': return !this.s.solo;
    case 'deepones': return this.s.deepSupply === 0 || this.s.deepSupply > 0;
    case 'revenants': return p.agents.some(a => a.t === 'rec' && !a.rev) || this.revenantClaims(p).length > 0;
    case 'hart': return p.hand.length > 1 || p.discard.length > 0 || this.hartCities().length > 0;
    case 'explorers': return p.sup > 0 || this.cubesOnBoard(p) > 0;
    case 'fbi': return true;
  }
  return true;
};
Game.prototype.useCardAct = function* (p, card, act, free) {
  const sTM = this.s.tm;
  if (!this.playCard(p, card)) return false;
  if (act.obl) card.obl = 1;
  let ok;
  try { ok = yield* this['act_' + act.fn](p, card, act); } finally { }
  if (!ok) { // cancelado: la carta vuelve a la mano
    const i = p.played.indexOf(card); if (i >= 0) { p.played.splice(i, 1); p.hand.push(card); card.obl = 0; }
    return false;
  }
  this.log(`${this.pname(p)} usa ${defOf(card).name}.`);
  yield* this.afterResources(p);
  return true;
};
Game.prototype.cancelOpt = function (p, opts) { if (this.isHuman(p)) opts.push({ v: null, label: 'Cancelar' }); return opts; };

// ---- sellar / proteger ----
Game.prototype.chooseKind = function* (p, kinds) {
  if (kinds.length === 1) return kinds[0];
  return yield* this.ask(p, 'choice', 'Elige acción.', kinds.map(k => ({ v: k, label: { sk: 'Asesinar', se: 'Sellar', pr: 'Proteger' }[k] })), { show: true });
};
Game.prototype.sealGeneric = function* (p, card, act, kinds, o) {
  o = o || {};
  const ex = [card.u];
  const per = this.performers(p, card, act);
  // opciones (agente, tipo) viables
  const opts = [];
  for (const a of per) for (const k of kinds) {
    if (k === 'sk' ? this.canKill(p, a, ex) : this.canSealHere(p, a, ex)) opts.push({ v: { a, k }, label: `${this.agentName(a)} en ${CITIES[a.city].name}: ${{ sk: 'Asesinar', se: 'Sellar', pr: 'Proteger' }[k]}` });
  }
  if (!opts.length) return false;
  this.cancelOpt(p, opts);
  const ch = yield* this.ask(p, 'sealkill', 'Elige Agente y acción.', opts, { show: true });
  if (!ch) return false;
  if (ch.k === 'sk') return yield* this.doAssassinate(p, ch.a, o);
  return yield* this.doSeal(p, ch.a, ch.k === 'se' ? 'sealed' : 'protected', o);
};
Game.prototype.payPower = function* (p, ci, need, label) {
  const base = this.agentPowerHere(p, ci);
  const extra = need - base;
  let set = [];
  if (extra > 0) { const r = yield* this.pickSources(p, 'power', { need: extra, text: label || `Cartas con Poder para alcanzar ${need} (los Agentes aportan ${base}).` }); if (!r) return null; set = r.set; }
  return set;
};
Game.prototype.doSeal = function* (p, agent, mode, o) {
  const s = this.s, ci = agent.city, c = this.city(ci); const gv = CITIES[ci].gate;
  const tbl = `Valor de Gate: ${gv} | Poder de tus Agentes aquí: ${this.agentPowerHere(p, ci)}`;
  yield* this.info(p, `${mode === 'sealed' ? 'Sellar' : 'Proteger'} el Gate de ${CITIES[ci].name}.`, [['Valor de Gate (Poder necesario)', 'Poder de tus Agentes aquí'], [gv, this.agentPowerHere(p, ci)]]);
  const set = yield* this.payPower(p, ci, gv);
  if (set === null) return false;
  this.spend(p, set);
  c.gate = { st: mode, by: p.id };
  this.log(`${this.pname(p)} ${mode === 'sealed' ? 'sella' : 'protege'} el Gate de ${CITIES[ci].name}.`);
  if (!o.noSanity) yield* this.sanityTest(p, { agent, gate: true, reason: 'Gate' });
  return true;
};
Game.prototype.doAssassinate = function* (p, agent, o) {
  o = o || {}; const s = this.s;
  const tg = this.killTargets(p, agent, o);
  const costOf = t => o.shoggoth ? 0 : CITIES[agent.city].control;
  const opts = tg.filter(t => o.shoggoth || this.canPayPower(p, agent.city, costOf(t), [])).map(t => ({ v: t, label: t.cu ? `Cultista ${s.sol.cult.indexOf(t.cu) + 1} (${CITIES[t.cu.city].name})` : `${this.pname(t.q)}: ${this.agentName(t.t)} (${CITIES[t.t.city].name})` }));
  if (!opts.length) return false;
  const t = yield* this.ask(p, 'target', 'Asesinar: elige el Agente.', opts, { show: true });
  const ci = o.shoggoth ? (t.t ? t.t.city : t.cu.city) : agent.city;
  const need = o.shoggoth ? 0 : CITIES[ci].control;
  if (this.isHuman(p)) yield* this.info(p, `Asesinar en ${CITIES[ci].name}.`, [['Valor de Control (Poder necesario)', 'Poder de tus Agentes aquí'], [need, this.agentPowerHere(p, ci)]]);
  yield* this.info(p, `Asesinar en ${CITIES[ci].name}: valor de control ${need}. Poder de tus Agentes aquí: ${this.agentPowerHere(p, ci)}.`);
  const set = yield* this.payPower(p, ci, need);
  if (set === null) return false;
  this.spend(p, set);
  if (t.cu) { yield* this.assassinateCultist(p, t.cu); return true; }
  const q = t.q, tok = t.t;
  if (tok.t === 'main') {
    // revelar Lealtad
    if (!q.imposter) q.revealed = true;
    this.log(`${this.pname(p)} asesina al Agente principal de ${this.pname(q)}; su Lealtad es ${q.imposter ? '(oculta)' : q.alleg}.`);
    if (this.isCultistSide(q)) { this.log('Es un Cultista: se cancela el asesinato.'); return true; }
    p.crypt.push({ owner: q.id, t: 'main' }); this.trigger('Agente principal asesinado'); return true;
  }
  // Agente reclutado
  const k = q.agents.indexOf(tok); q.agents.splice(k, 1); q.frames++;
  this.log(`${this.pname(p)} asesina a ${this.agentName(tok)} de ${this.pname(q)}.`);
  if (hasMythos(p, 'Herbert West') && this.agentCount(p) < 6) {
    const cl = yield* this.yesno(p, `Herbert West: ¿reclamas a ${this.agentName(tok)} en lugar de dejarlo en tu Cripta?`);
    if (cl) {
      this.takeCard(q, tok.card); p.discard.push(tok.card); p.agents.push(tok); p.frames--;
      this.log(`${this.pname(p)} reclama a ${this.agentName(tok)} (Herbert West).`);
      return true;
    }
  }
  p.crypt.push({ owner: q.id, t: 'rec', g: tok.g });
  this.obliterate(q, tok.card, { replace: true, reshuffle: true });
  return true;
};
Game.prototype.assassinateCultist = function* (p, cu) {
  const s = this.s; cu.revealed = true; s.sol.elderVP -= 3;
  this.log(`${this.pname(p)} asesina a un Cultista: su carta se revela y el Elder One pierde 3 PV.`);
};

/* ---------- Prueba de cordura ---------- */
Game.prototype.insaneLimit = function (p) { return hasMythos(p, 'Carl Jung') ? 5 : 3; };
Game.prototype.sanityTest = function* (p, ctx) {
  const s = this.s; ctx = ctx || {};
  if (!s.bag.length) { this.log('La bolsa de cordura está vacía.'); return; }
  { const nI = s.bag.filter(x => x === 'I').length, nS = s.bag.length - nI;
    yield* this.info(p, `Prueba de cordura de ${this.pname(p)} (${ctx.reason || 'efecto'}): se saca una ficha al azar de la bolsa.`, [['Fichas en la bolsa', 'Locura', 'Cordura'], [s.bag.length, nI, nS], ['Probabilidad de locura', Math.round(100 * nI / s.bag.length) + ' %', '']]); }
  const tok = s.bag.pop();
  p.sanity.push(tok);
  const ins = p.sanity.filter(x => x === 'I').length;
  yield* this.info(p, `Prueba de cordura de ${this.pname(p)}: sale una ficha de ${tok === 'I' ? 'LOCURA' : 'cordura'}. (Fichas de locura: ${ins})`);
  this.log(`Prueba de cordura de ${this.pname(p)}: ${tok === 'I' ? 'locura' : 'cordura'} (${ins}).`);
  if (tok !== 'I') return;
  if (ctx.gate && ctx.agent && ctx.agent.t === 'rec') {
    const i = p.agents.indexOf(ctx.agent);
    if (i >= 0) { p.agents.splice(i, 1); this.obliterate(p, ctx.agent.card, { replace: true, reshuffle: true }); p.frames++; this.log(`${this.agentName(ctx.agent)} es obliterado por la locura.`); }
  }
  if (ins >= this.insaneLimit(p) && !p.insaneDone) {
    p.insaneDone = true;
    this.log(`${this.pname(p)} es llevado a la locura.`);
    if (!p.imposter) p.revealed = true;
    if (this.isCultistSide(p)) { this.log('Su Lealtad (Cultista) queda revelada; la partida continúa.'); }
    else this.trigger('Un jugador es llevado a la locura');
  } else if (hasMythos(p, 'Pandemonium') && !this.s.solo) {
    const opts = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: 'Dar a ' + this.pname(q) }));
    if (opts.length) {
      const q = yield* this.ask(p, 'choice', 'Pandemonium: da esta carta a otro jugador.', opts, { show: true });
      const i = p.mythos.findIndex(m => D.mythos[m.g].name === 'Pandemonium'); const card = p.mythos.splice(i, 1)[0]; q.mythos.push(card);
    }
  }
};

/* ---------- Revelar Lealtad ---------- */
Game.prototype.gateValueOf = function (p, st) { let n = 0; this.s.cities.forEach((c, i) => { if (c.gate.st === st && c.gate.by === p.id) n += CITIES[i].gate; }); return n; };
Game.prototype.alignScore = function (p) {
  // PV por Lealtad (rango de pista + Gates) — se usa al revelar y al final
  const a = this.effAlleg(p); let v = 0;
  const invR = VP_BY_IDX[this.s.invest], ritR = VP_BY_IDX[this.s.ritual];
  if (a === 'Investigator') v = invR + this.gateValueOf(p, 'sealed');
  else if (a === 'Cultist') v = ritR + this.gateValueOf(p, 'protected');
  else if (a === 'Dissident Investigator') v = invR + this.gateValueOf(p, 'sealed') + this.gateValueOf(p, 'protected');
  else v = ritR + this.gateValueOf(p, 'sealed') + this.gateValueOf(p, 'protected');
  return v;
};
Game.prototype.revealPot = function (p) { return this.alignScore(p) - 0; };
Game.prototype.canReveal = function (p) {
  if (p.revealed || p.imposter || this.s.solo) return false;
  const a = this.effAlleg(p);
  if (a === 'Cultist' && !this.opts.rules.cultistVpEnd) return false;
  return p.vp + this.revealPot(p) >= END_VP[this.s.n];
};
Game.prototype.revealAction = function* (p) {
  if (!this.canReveal(p)) return false;
  const pot = this.revealPot(p);
  yield* this.info(p, `${this.pname(p)} revela su Lealtad (${p.alleg}): +${pot} PV por pistas y Gates. Total ${p.vp + pot} (objetivo ${END_VP[this.s.n]}).`);
  p.vp += pot; p.revealed = true; p.scoredReveal = true;
  this.log(`${this.pname(p)} revela su Lealtad: ${p.alleg}. (${p.vp} PV)`);
  this.trigger('Un jugador alcanza los PV y revela su Lealtad');
  return true;
};

/* ===================== funciones de ACTION / FREE ACTION ===================== */
const G = Game.prototype;
G.act_draw2 = function* (p) { this.draw(p, 2); return true; };
G.act_wallstreet = function* (p) {
  this.draw(p, 1);
  const tg = yield* this.ask(p, 'target', 'Wall Street: elige dónde añadir 2 cubos.', this.targetOpts(p), { show: true });
  this.addCubes(p, tg, 2); return true;
};
G.act_freemasons = function* (p) {
  const opts = p.hand.map(c => ({ v: c, label: defOf(c).name }));
  const sel = yield* this.ask(p, 'discard', 'Freemasons: descarta cualquier número de cartas para robar esa cantidad.', opts, { multi: true, min: 0, max: opts.length, show: true });
  for (const c of sel) { const l = this.locate(p, c); if (l && l.z === 'hand') { p.hand.splice(l.i, 1); p.discard.push(c); } }
  this.draw(p, sel.length); return true;
};
G.act_propaganda = function* (p) {
  if (p.gen > 0) { p.gen--; p.sup++; }
  const tg = yield* this.ask(p, 'target', 'Propaganda: añade un cubo.', this.targetOpts(p), { show: true });
  this.addCubes(p, tg, 1); return true;
};
G.act_explorers = function* (p) {
  yield* this.retrieveCubes(p, Math.min(2, this.cubesOnBoard(p)), 'Explorers Club');
  const tg = yield* this.ask(p, 'target', 'Explorers Club: añade 2 cubos.', this.targetOpts(p), { show: true });
  this.addCubes(p, tg, 2); return true;
};
G.act_lock = function* (p, card) {
  const opts = [];
  if (this.s.locksLeft > 0) opts.push({ v: 'place', label: 'Colocar un Lock' });
  if (this.lockTargets(true).length) opts.push({ v: 'remove', label: 'Retirar un Lock' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Lock: elige.', opts, { show: true });
  if (!m) return false;
  const tg = this.lockTargets(m === 'remove').filter(() => true);
  const l = yield* this.ask(p, 'target', m === 'place' ? 'Coloca un Lock (máx. 1 por carta/Espacio).' : 'Retira un Lock.', tg, { show: true });
  this.setLock(l, m === 'place'); this.log(`${m === 'place' ? 'Lock colocado en' : 'Lock retirado de'} ${this.locName(l)}.`); return true;
};
G.act_eldersign = function* (p) {
  const opts = [];
  if (this.s.locksLeft > 0) opts.push({ v: 'place', label: 'Colocar un Lock' });
  if (this.lockTargets(true).length) opts.push({ v: 'move', label: 'Mover un Lock' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Elder Sign: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'place') { const l = yield* this.ask(p, 'target', 'Coloca un Lock.', this.lockTargets(false), { show: true }); this.setLock(l, true); return true; }
  const from = yield* this.ask(p, 'target', 'Mueve un Lock desde...', this.lockTargets(true), { show: true });
  const to = this.lockTargets(false); if (!to.length) return true;
  const dst = yield* this.ask(p, 'target', '...hasta.', to, { show: true });
  this.setLock(from, false); this.setLock(dst, true); return true;
};
G.act_fbi = function* (p) {
  if (!this.s.solo) {
    const opts = [];
    for (const q of this.P) if (q.id !== p.id) {
      for (let i = 0; i < NC; i++) { if (this.city(i).cubes[q.id]) opts.push({ v: { q, l: { t: 'city', c: i } }, label: `${this.pname(q)}: ${this.locName({ t: 'city', c: i })} (${this.city(i).cubes[q.id]})` }); if (this.city(i).pcubes[q.id] && this.primaryAt(i)) opts.push({ v: { q, l: { t: 'prim', c: i } }, label: `${this.pname(q)}: ${this.locName({ t: 'prim', c: i })} (${this.city(i).pcubes[q.id]})` }); }
    }
    if (opts.length) { const t = yield* this.ask(p, 'target', 'FBI: otro jugador recupera 2 cubos de...', opts, { show: true }); this.retrieveFrom(t.l, t.q.id, 2); }
  }
  const opts2 = []; for (let i = 0; i < NC; i++) opts2.push({ v: { t: 'city', c: i }, label: this.locName({ t: 'city', c: i }) });
  if (p.sup > 0) { const l = yield* this.ask(p, 'target', 'FBI: añade 1 cubo a un Espacio de Ciudad.', opts2, { show: true }); this.addCubes(p, l, 1); }
  return true;
};
G.act_roadster = function* (p) {
  this.draw(p, 1);
  const ags = p.agents.map((a, i) => ({ v: i, label: `${this.agentName(a)} (${CITIES[a.city].name})` })).filter((x, i) => this.canMoveAgent(p.agents[i]));
  const ai = yield* this.ask(p, 'target', 'Roadster: elige un Agente para mover.', ags, { show: true });
  const opts = []; for (let i = 0; i < NC; i++) if (i !== this.s.cthulhu) opts.push({ v: i, label: CITIES[i].name });
  p.agents[ai].city = yield* this.ask(p, 'place', 'Roadster: mueve a cualquier Espacio de Ciudad.', opts, { show: true });
  return true;
};
G.act_martial = function* (p) {
  const cs = Object.keys(p.control).map(Number);
  const ci = yield* this.ask(p, 'place', 'Martial Law: elige una Ciudad que controlas.', cs.map(i => ({ v: i, label: CITIES[i].name })), { show: true });
  this.s.martial = ci;
  for (const q of this.P) if (q.id !== p.id) this.retrieveFrom({ t: 'city', c: ci }, q.id);
  if (this.s.sol) for (const k of ['c0', 'c1']) if (this.city(ci).cubes[k]) this.sol_retrieve({ t: 'city', c: ci }, k);
  for (const [a] of ADJ[ci]) {
    if (p.sup <= 0) break;
    this.addCubes(p, { t: 'city', c: a }, 1);
  }
  this.log(`Martial Law en ${CITIES[ci].name}.`); return true;
};
G.act_secretOrder = function* (p) {
  const lim = this.limboOf(p.id);
  if (lim > 0) {
    const opts = []; for (let i = 0; i <= lim; i++) opts.push({ v: i, label: `${i} cubo(s) del Limbo` });
    const n = yield* this.ask(p, 'number', 'Secret Order: cuántos cubos del Limbo añadir.', opts, { show: true });
    if (n > 0) {
      const tg = yield* this.ask(p, 'target', 'Secret Order: elige carta o Espacio.', this.targetOpts(p), { show: true });
      this.s.limbo[p.id] -= n; const h = this.holder(tg); h.cubes[p.id] = (h.cubes[p.id] || 0) + n;
    }
  }
  let t; const s = this.s;
  if (s.ritual < s.invest) t = 'r'; else if (s.invest < s.ritual) t = 'i';
  else t = yield* this.ask(p, 'choice', 'Secret Order: empate, elige pista.', [{ v: 'r', label: 'Ritual +1' }, { v: 'i', label: 'Investigación +1' }], { show: true });
  if (t === 'r') s.ritual = Math.min(TRACK_END, s.ritual + 1); else s.invest = Math.min(TRACK_END, s.invest + 1);
  this.checkTrackEnd(); return true;
};
G.corruptionOpts = function (p) {
  const out = [];
  for (let i = 0; i < NC; i++) { const c = this.city(i); if (c.ctl === null || c.ctl === undefined) { if (this.claimOK(p, { t: 'city', c: i }, { noInfluence: true }) ) out.push({ v: { k: 'city', c: i }, label: 'Reclamar ' + CITIES[i].name }); } }
  const mainA = p.agents.find(a => a.t === 'main');
  if (mainA && this.agentCount(p) < 6) for (const q of this.P) if (q.id !== p.id) for (const a of q.agents) if (a.t === 'rec' && a.city === mainA.city) out.push({ v: { k: 'agent', q, a }, label: `Reclamar a ${this.agentName(a)} de ${this.pname(q)}` });
  return out;
};
G.act_corruption = function* (p) {
  const opts = this.cancelOpt(p, this.corruptionOpts(p));
  const ch = yield* this.ask(p, 'target', 'Corruption: elige qué reclamar.', opts, { show: true });
  if (!ch) return false;
  if (ch.k === 'city') { yield* this.doClaim(p, { t: 'city', c: ch.c }, { noInfluence: true }); return true; }
  this.takeAgent(p, ch.q, ch.a); this.gainTesla(p); return true;
};
G.takeAgent = function (p, q, a) {
  const i = q.agents.indexOf(a); q.agents.splice(i, 1); q.frames++;
  this.takeCard(q, a.card);
  p.discard.push(a.card); p.agents.push(a); p.frames--;
  this.log(`${this.pname(p)} reclama a ${this.agentName(a)} de ${this.pname(q)}.`);
};
G.act_nightgaunt = function* (p) {
  const opts = this.P.filter(q => q.id !== p.id).map(q => ({ v: q, label: this.pname(q) }));
  const q = yield* this.ask(p, 'target', 'Night-Gaunt: elige a otro jugador.', opts, { show: true });
  yield* this.sanityTest(q, { reason: 'Night-Gaunt' });
  if (q.hand.length) { const i = Math.floor(this.rng() * q.hand.length); const c = q.hand.splice(i, 1)[0]; q.discard.push(c); this.log(`${this.pname(q)} descarta una carta al azar.`); }
  return true;
};
G.act_deepones = function* (p) {
  const s = this.s;
  if (s.deepSupply === 0) { this.trigger('Deep Ones: los 8 están en juego'); return true; }
  const copts = []; for (let i = 0; i < NC; i++) copts.push({ v: i, label: CITIES[i].name });
  const nopts = []; for (let i = 0; i <= Math.min(2, s.deepSupply); i++) nopts.push({ v: i, label: `${i}` });
  const n = yield* this.ask(p, 'number', 'Deep Ones: cuántos colocar (hasta 2).', nopts, { show: true });
  let ci = null;
  if (n > 0) { ci = yield* this.ask(p, 'place', 'Deep Ones: elige el Espacio de Ciudad.', copts, { show: true }); this.city(ci).deep += n; s.deepSupply -= n; this.log(`${n} Deep Ones en ${CITIES[ci].name}.`); }
  // reclamar 1 Ciudad con valor de control <= Deep Ones allí
  const co = []; for (let i = 0; i < NC; i++) if (CITIES[i].control <= this.city(i).deep && this.claimOK(p, { t: 'city', c: i }, { noInfluence: true })) co.push({ v: i, label: `${CITIES[i].name} (valor ${CITIES[i].control}, Deep Ones ${this.city(i).deep})` });
  if (co.length) {
    co.push({ v: null, label: 'No reclamar' });
    const c = yield* this.ask(p, 'claim', 'Deep Ones: reclama 1 Ciudad.', co, { show: true });
    if (c !== null && c !== undefined) yield* this.doClaim(p, { t: 'city', c }, { noInfluence: true });
  }
  return true;
};
G.revenantClaims = function (p) {
  const out = [];
  for (const q of this.P) if (q.id !== p.id) for (const a of q.agents) if (a.t === 'rec' && this.agentCount(p) < 6 && p.agents.some(m => m.rev && m.city === a.city)) out.push({ q, a });
  return out;
};
G.act_revenants = function* (p) {
  const opts = [];
  p.agents.forEach(a => { if (a.t === 'rec' && !a.rev) opts.push({ v: { k: 'flip', a }, label: `Convertir en Revenant a ${this.agentName(a)}` }); });
  for (const r of this.revenantClaims(p)) opts.push({ v: { k: 'claim', q: r.q, a: r.a }, label: `Reclamar a ${this.agentName(r.a)} de ${this.pname(r.q)}` });
  this.cancelOpt(p, opts);
  const ch = yield* this.ask(p, 'choice', 'Revenants: elige.', opts, { show: true });
  if (!ch) return false;
  if (ch.k === 'flip') { ch.a.rev = true; this.log(`${this.agentName(ch.a)} es ahora un Revenant.`); } else { this.takeAgent(p, ch.q, ch.a); this.gainTesla(p); }
  return true;
};
G.hartCities = function () { const o = []; for (let i = 0; i < NC; i++) if (this.primaryAt(i) && !Object.keys(this.city(i).cubes).length && !Object.keys(this.city(i).pcubes).length) o.push(i); return o; };
G.act_hart = function* (p) {
  const opts = [];
  p.hand.forEach(c => opts.push({ v: { z: 'hand', c }, label: `Mano: ${defOf(c).name}` }));
  p.discard.forEach(c => opts.push({ v: { z: 'discard', c }, label: `Descarte: ${defOf(c).name}` }));
  this.hartCities().forEach(i => opts.push({ v: { z: 'city', i }, label: `Carta Primaria: ${defOf(this.primaryAt(i)).name} (${CITIES[i].name})` }));
  this.cancelOpt(p, opts);
  const ch = yield* this.ask(p, 'target', 'Hart Island: obliterar 1 carta.', opts, { show: true });
  if (!ch) return false;
  if (ch.z === 'city') { const c = this.city(ch.i); const card = c.deck.shift(); this.s.removed.push(card); this.revealNext(ch.i, p); }
  else this.obliterate(p, ch.c, {});
  return true;
};
G.act_daiyu = function* (p) {
  const lim = this.limboOf(p.id);
  const mo = this.s.row.map((r, i) => ({ v: i, label: D.mythos[r.card.g].name }));
  const i = yield* this.ask(p, 'target', 'Daiyu Hark: elige una carta Mythos de la fila.', mo, { show: true });
  const opts = []; for (let k = 0; k <= Math.min(2, lim); k++) opts.push({ v: k, label: `${k} cubo(s)` });
  const n = yield* this.ask(p, 'number', 'Cubos del Limbo a añadir (hasta 2).', opts, { show: true });
  this.s.limbo[p.id] -= n; const h = this.holder({ t: 'myth', i }); h.cubes[p.id] = (h.cubes[p.id] || 0) + n; return true;
};
G.act_moses = function* (p, card, act) {
  const opts = [];
  if (this.performers(p, card, act).some(a => this.canSealHere(p, a, [card.u]))) opts.push({ v: 'se', label: 'Sellar' });
  if (p.sanity.indexOf('I') >= 0) opts.push({ v: 'ret', label: 'Devolver una ficha de locura a la bolsa' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Moses Fleet: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'ret') { p.sanity.splice(p.sanity.indexOf('I'), 1); this.s.bag.push('I'); shuffle(this.s.bag, this.rng); this.log('Una ficha de locura vuelve a la bolsa.'); return true; }
  return yield* this.sealGeneric(p, card, act, ['se']);
};
G.act_sk_se = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['sk', 'se']); };
G.act_sk_pr = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['sk', 'pr']); };
G.act_se_pr = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['se', 'pr']); };
G.act_sk = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['sk']); };
G.act_se = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['se']); };
G.act_seNoSanity = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['se'], { noSanity: true }); };
G.act_otherGate = function* (p, c, a) { return yield* this.sealGeneric(p, c, a, ['se', 'pr'], { noSanity: true }); };
G.act_shoggoth = function* (p) {
  const dummy = { city: -1 };
  return yield* this.doAssassinate(p, dummy, { any: true, shoggoth: true });
};
G.act_isabella = function* (p, c, a) {
  const ok = yield* this.sealGeneric(p, c, a, ['sk', 'se']);
  if (!ok) return false;
  const opts = p.hand.map(x => ({ v: x, label: defOf(x).name }));
  if (opts.length) {
    const sel = yield* this.ask(p, 'discard', 'Isabella Impossible: descarta cualquier número de cartas (opcional).', opts, { multi: true, min: 0, max: opts.length, show: true });
    for (const x of sel) { const l = this.locate(p, x); if (l && l.z === 'hand') { p.hand.splice(l.i, 1); p.discard.push(x); } }
  }
  return true;
};
G.act_widow = function* (p, c, a) {
  const before = p.crypt.length; const peekTargets = [];
  const ok = yield* this.sealGeneric(p, c, a, ['sk']);
  if (ok && p.crypt.length > before) {
    const e = p.crypt[p.crypt.length - 1]; const q = this.P[e.owner];
    if (e.t === 'rec') yield* this.info(p, `The Widow: la Lealtad de ${this.pname(q)} es ${q.imposter ? '(oculta por Imposter)' : q.alleg}.`);
  }
  return ok;
};
G.act_nelson = function* (p, c, a) {
  const opts = [];
  if (this.performers(p, c, a).some(x => this.canSealHere(p, x, [c.u]))) opts.push({ v: 'se', label: 'Sellar' });
  if (this.lockTargets(true).length) opts.push({ v: 'rm', label: 'Retirar un Lock' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Nelson Coin: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'rm') { const l = yield* this.ask(p, 'target', 'Retira un Lock.', this.lockTargets(true), { show: true }); this.setLock(l, false); return true; }
  return yield* this.sealGeneric(p, c, a, ['se']);
};
G.act_adsila = function* (p, c, a) {
  const opts = [];
  if (this.performers(p, c, a).some(x => this.canKill(p, x, [c.u]))) opts.push({ v: 'sk', label: 'Asesinar' });
  if (this.lockTargets(true).length) opts.push({ v: 'mv', label: 'Mover un Lock' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Adsila Chavos: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'mv') {
    const from = yield* this.ask(p, 'target', 'Mueve un Lock desde...', this.lockTargets(true), { show: true });
    const to = this.lockTargets(false); if (!to.length) return true;
    const dst = yield* this.ask(p, 'target', '...hasta.', to, { show: true });
    this.setLock(from, false); this.setLock(dst, true); return true;
  }
  return yield* this.sealGeneric(p, c, a, ['sk']);
};
G.act_lachlan = function* (p, c, a) {
  const opts = [];
  if (this.performers(p, c, a).some(x => this.canSealHere(p, x, [c.u]))) opts.push({ v: 'se', label: 'Sellar' });
  if (this.limboOf(p.id) > 0) opts.push({ v: 'ret', label: 'Recuperar todos tus cubos del Limbo' });
  this.cancelOpt(p, opts);
  const m = yield* this.ask(p, 'choice', 'Father Lachlan: elige.', opts, { show: true });
  if (!m) return false;
  if (m === 'ret') { p.sup += this.s.limbo[p.id]; this.s.limbo[p.id] = 0; return true; }
  return yield* this.sealGeneric(p, c, a, ['se']);
};

/* ---------- Mythos con ACCIÓN / GRATIS ---------- */
G.mythosActions = function (p) {
  const out = [];
  if (hasMythos(p, 'The Whateleys') && p.wh && Object.values(p.wh).some(v => v === 'down')) out.push({ id: 'wh', label: 'The Whateleys: voltear las fichas boca abajo a boca arriba' });
  return out;
};
G.mythosFree = function (p) {
  const out = [], tm = this.s.tm;
  if (hasMythos(p, 'Disciples') && !tm.disciples && p.sup > 0 && p.agents.some(a => a.city >= 0)) out.push({ id: 'disciples', label: 'Disciples: añadir 1 cubo a un Espacio con un Agente' });
  if (hasMythos(p, 'Offering') && !tm.offering && p.hand.length) out.push({ id: 'offering', label: 'Offering: descartar 1 carta y robar 1' });
  if (hasMythos(p, 'J. Edgar Hoover') && !tm.hoover) { p.hoover = p.hoover || []; if ((p.hand.length && p.hoover.length < 3) || p.hoover.length) out.push({ id: 'hoover', label: 'J. Edgar Hoover: guardar carta / recuperar cartas' }); }
  if (hasMythos(p, 'De Vermis Mysteriis')) { const t = this.claimables(p, { noInfluence: true }).filter(l => l.t !== 'city' && this.nCubes(l, p.id) >= 2); if (t.length) out.push({ id: 'devermis', label: 'De Vermis Mysteriis: obliterar y reclamar carta con 2+ cubos tuyos' }); }
  return out;
};
G.runMythosAct = function* (p, f, free) {
  const tm = this.s.tm;
  switch (f.id) {
    case 'wh': for (const k of Object.keys(p.wh)) p.wh[k] = 'up'; this.log('Fichas Whateley boca arriba.'); return true;
    case 'disciples': {
      const opts = []; p.agents.forEach(a => { if (a.city >= 0 && !opts.some(o => o.v === a.city)) opts.push({ v: a.city, label: CITIES[a.city].name }); });
      const c = yield* this.ask(p, 'place', 'Disciples: añade 1 cubo a un Espacio con uno de tus Agentes.', this.cancelOpt(p, opts), { show: true });
      if (c === null || c === undefined) return false;
      tm.disciples = true; this.addCubes(p, { t: 'city', c }, 1); return true;
    }
    case 'offering': {
      const opts = p.hand.map(c => ({ v: c, label: defOf(c).name }));
      const c = yield* this.ask(p, 'discard', 'Offering: descarta 1 carta de tu mano para robar 1.', this.cancelOpt(p, opts), { show: true });
      if (!c) return false;
      tm.offering = true; const l = this.locate(p, c); p.hand.splice(l.i, 1); p.discard.push(c); this.draw(p, 1); return true;
    }
    case 'hoover': {
      p.hoover = p.hoover || [];
      const opts = [];
      if (p.hand.length && p.hoover.length < 3) opts.push({ v: 'put', label: 'Guardar 1 carta de la mano boca abajo' });
      if (p.hoover.length) opts.push({ v: 'ret', label: `Devolver las ${p.hoover.length} cartas a la mano` });
      this.cancelOpt(p, opts);
      const m = yield* this.ask(p, 'choice', 'J. Edgar Hoover: elige.', opts, { show: true });
      if (!m) return false;
      tm.hoover = true;
      if (m === 'ret') { for (const c of p.hoover.splice(0)) p.hand.push(c); return true; }
      const c = yield* this.ask(p, 'discard', 'Elige la carta a guardar.', p.hand.map(x => ({ v: x, label: defOf(x).name })), { show: true });
      const l = this.locate(p, c); p.hand.splice(l.i, 1); p.hoover.push(c); return true;
    }
    case 'devermis': {
      const t = this.claimables(p, { noInfluence: true }).filter(l => l.t !== 'city' && this.nCubes(l, p.id) >= 2);
      const l = yield* this.ask(p, 'claim', 'De Vermis Mysteriis: elige qué reclamar.', this.cancelOpt(p, t.map(x => ({ v: x, label: this.claimLabel(x) }))), { show: true });
      if (!l) return false;
      const i = p.mythos.findIndex(m => D.mythos[m.g].name === 'De Vermis Mysteriis'); const card = p.mythos.splice(i, 1)[0]; this.s.removed.push(card);
      yield* this.doClaim(p, l, {}); return true;
    }
  }
  return false;
};

/* ===================== PUNTUACIÓN FINAL ===================== */
Game.prototype.vpOfMythos = function (p, m, forSide) {
  const d = D.mythos[m.g]; let v = 0;
  const vp = d.vp;
  if (vp === 'generic1') v += 1;
  else if (vp === 'generic-3') v -= 3;
  else if (vp === 'cultist1') { if (forSide === 'C') v += 1; }
  else if (vp === 'cultist2') { if (forSide === 'C') v += 2; }
  return v;
};
Game.prototype.scoreDetail = function (p) {
  const a = this.effAlleg(p); const det = []; let v = 0;
  const add = (n, why) => { if (n) { v += n; det.push([why, n]); } };
  const side = a === 'Investigator' ? 'I' : a === 'Cultist' ? 'C' : 'D';
  if (!p.revealed) add(3, 'Lealtad no revelada');
  // cartas/Agentes con PV genéricos
  for (const m of p.mythos) add(this.vpOfMythos(p, m, side), D.mythos[m.g].name);
  for (const ag of p.agents) if (ag.t === 'rec') { const vp = D.primary[ag.g].vp; if (vp === 'generic1') add(1, this.agentName(ag)); }
  // END GAME de Mythos
  if (hasMythos(p, 'Randolph Carter')) add(p.mythos.length, 'Randolph Carter (END GAME)');
  if (side === 'I') {
    if (!p.scoredReveal) { add(VP_BY_IDX[this.s.invest], 'Pista de Investigación'); add(this.gateValueOf(p, 'sealed'), 'Gates sellados'); }
    for (const ag of p.agents) if (ag.t === 'rec') { const vp = D.primary[ag.g].vp; if (vp === 'investigator1') add(1, this.agentName(ag)); if (vp === 'investigator2') add(2, this.agentName(ag)); }
  } else if (side === 'C') {
    if (!p.scoredReveal) { add(VP_BY_IDX[this.s.ritual], 'Pista de Ritual'); add(this.gateValueOf(p, 'protected'), 'Gates protegidos'); }
    add(p.crypt.length, 'Agentes asesinados');
    add(p.agents.filter(x => x.rev).length, 'Revenants');
    if (p.discard.concat(p.hand, p.deck, p.played).some(c => c.k === 'primary' && D.primary[c.g].name === 'Deep Ones') && this.s.deepSupply === 0) add(8, 'Deep Ones (8 en juego)');
  } else {
    if (p.revealed) add(-3, 'Disidente revelado');
    if (!p.scoredReveal) { add(a === 'Dissident Investigator' ? VP_BY_IDX[this.s.invest] : VP_BY_IDX[this.s.ritual], 'Pista de su antigua lealtad'); add(this.gateValueOf(p, 'sealed') + this.gateValueOf(p, 'protected'), 'Gates sellados y protegidos'); }
    add(p.crypt.length, 'Agentes asesinados');
  }
  return { v, det, total: p.vp + v };
};
Game.prototype.finalScoring = function* () {
  const s = this.s; s.over = true;
  const res = { players: [], winners: [], eliminated: [] };
  if (s.solo) {
    const p = this.P[0]; const sd = this.scoreDetail(p);
    res.players.push({ id: 0, total: sd.total, det: sd.det, base: p.vp });
    res.elder = s.sol.elderVP; res.winners = sd.total >= s.sol.elderVP ? [0] : []; s.result = res;
    this.log(`FIN. Jugador ${sd.total} PV, Elder One ${s.sol.elderVP} PV.`);
    return;
  }
  for (const p of this.P) { const sd = this.scoreDetail(p); res.players.push({ id: p.id, total: sd.total, det: sd.det, base: p.vp, alleg: p.alleg, eff: this.effAlleg(p), mythos: p.mythos.length, dagon: hasMythos(p, 'Dagon') }); }
  const rank = pl => pl.eff.startsWith('Dissident') ? 0 : pl.eff === 'Cultist' ? 1 : 2;
  const better = (x, y) => { // x gana a y en empate
    if (x.dagon !== y.dagon) return x.dagon;
    return rank(x) > rank(y);
  };
  const min = Math.min(...res.players.map(x => x.total));
  let lows = res.players.filter(x => x.total === min);
  // en empate por el último puesto: pierde primero Disidente, luego Cultista, luego Investigador (Dagon gana empates)
  lows.sort((a, b) => (a.dagon !== b.dagon) ? (a.dagon ? 1 : -1) : rank(a) - rank(b));
  const worst = lows[0];
  const elimSet = new Set();
  if (worst.eff.startsWith('Dissident')) { for (const x of lows) if (x.eff.startsWith('Dissident') && x.dagon === worst.dagon) elimSet.add(x.id); }
  else for (const x of res.players) if (x.eff === worst.eff) elimSet.add(x.id);
  res.eliminated = [...elimSet];
  let rem = res.players.filter(x => !elimSet.has(x.id));
  if (!rem.length) rem = res.players.slice();
  const top = Math.max(...rem.map(x => x.total));
  let tied = rem.filter(x => x.total === top);
  if (tied.length > 1) { const mm = Math.max(...tied.map(x => x.mythos)); const d1 = tied.filter(x => x.dagon); if (d1.length && d1.length < tied.length) tied = d1; else tied = tied.filter(x => x.mythos === mm); }
  if (tied.length > 1) { const rk = Math.max(...tied.map(rank)); tied = tied.filter(x => rank(x) === rk); }
  res.winners = tied.map(x => x.id); s.result = res;
  this.log(`FIN. Ganador(es): ${res.winners.map(i => this.pname(this.P[i])).join(', ')}`);
};

/* ===================== MODO SOLITARIO ===================== */
Game.prototype.setupSolo = function () {
  const s = this.s, rng = this.rng;
  const names = Object.keys(D.elder);
  const elder = names[Math.floor(rng() * names.length)];
  const beh = shuffle(Object.keys(D.behavior), rng);
  s.sol = { elder, elderVP: 6, ins: 0, deck: beh, disc: [], effSeen: 0, cult: [{ city: -1, sup: 7, revealed: false, bag: [] }, { city: -1, sup: 7, revealed: false, bag: [] }], claimed: [], agentsClaimed: 0, mythos: [], sanityCards: 0, endAfter: false, cur: null };
  s.limbo.c0 = 0; s.limbo.c1 = 0;
  this.log(`Elder One: ${elder}.`);
};
Game.prototype.sol_retrieve = function (loc, k) {
  const h = this.holder(loc); const n = h.cubes[k] || 0; if (!n) return 0;
  delete h.cubes[k]; this.s.sol.cult[+k[1]].sup += n; return n;
};
Game.prototype.cultKey = i => 'c' + i;
Game.prototype.pathFrom = function (ci) { // ciudades en orden de camino empezando por ci (inclusive), con ciclo y portal Nueva Orleans->Arkham
  const i = CULT_PATH.indexOf(ci); const out = [];
  for (let k = 0; k < NC; k++) out.push(CULT_PATH[(i + k) % NC]);
  return out;
};
Game.prototype.cultPower = function (i, beh) {
  const s = this.s.sol; const cu = s.cult[i]; const cd = D.solo_cultists['cultist' + (i + 1)][cu.revealed ? 'revealed' : 'unrevealed'];
  return { power: cd.power, gold: cd.gold, inf: cd.inf };
};
Game.prototype.tokenPowerAt = function (ci) { return this.s.sol.cult.filter(c => c.city === ci).length * 1; };
Game.prototype.elderTurn = function* () {
  const s = this.s, sol = s.sol;
  if (!sol.deck.length) { sol.deck = shuffle(sol.disc.splice(0), this.rng); }
  const g = sol.deck.pop(); const beh = D.behavior[g]; sol.cur = g;
  this.log(`— Turno del Elder One (${sol.elder}) —`);
  const ops = BEH[g];
  yield* this.info(this.P[0], `Elder One: carta de comportamiento revelada.\nCultista 1: ${beh.c1}\nCultista 2: ${beh.c2}`);
  for (let i = 0; i < 2; i++) {
    const ok = yield* this.cultistRun(i, ops[i], beh);
    if (s.over) break;
  }
  sol.disc.push(g);
  if (ops[0][0] === 'effect' || ops[1][0] === 'effect') { sol.effSeen++; if (sol.effSeen >= 2) { sol.effSeen = 0; sol.deck = shuffle(sol.deck.concat(sol.disc.splice(0)), this.rng); } }
  // condiciones de fin
  if (sol.ins >= 5) { this.revealSolo(); this.trigger('El Elder One acumula 5 fichas de locura'); }
  if (this.elderGoal()) this.trigger(`Meta del Elder One (${sol.elder}) cumplida`);
  if (sol.elderVP >= 35) this.trigger('El Elder One alcanza 35 PV');
  if (this.P[0].vp >= 35) this.trigger('El jugador alcanza 35 PV');
  if (s.endTrig) s.over = true;
};
Game.prototype.revealSolo = function () { this.P[0].revealed = true; };
const BEH = {
  75: [['effect'], ['claimMythos', 'addPrim']],
  35: [['claimCity', 'skull'], ['claimPrim', 'addCity']],
  68: [['claimMythos', 'addPrim'], ['effect']],
  116: [['claimCity', 'addMythos'], ['protect', 'addPrim']],
  137: [['claimPrim', 'addMythos'], ['skull', 'addCity']],
  118: [['skull', 'addCity'], ['claimPrim', 'addMythos']],
  148: [['claimPrim', 'addCity'], ['claimCity', 'skull']],
  132: [['protect', 'addPrim'], ['claimCity', 'addMythos']],
};
Game.prototype.cultistRun = function* (i, ops, beh) {
  const s = this.s, sol = s.sol, cu = sol.cult[i];
  let failed = false, travelled = false;
  if (ops[0] === 'effect') {
    const ok = yield* this.elderEffect(i, beh);
    if (!ok) failed = true;
    yield* this.cultTravel(i); return;
  }
  for (const op of ops) {
    const ok = yield* this.cultOp(i, op, beh);
    if (!ok) { failed = true; break; }
  }
  if (failed) yield* this.cultTravel(i);
};
Game.prototype.cultTravel = function* (i, steps) {
  const cu = this.s.sol.cult[i]; steps = steps || 1;
  for (let k = 0; k < steps; k++) {
    const path = this.pathFrom(cu.city).slice(1);
    const nxt = path.find(c => c !== this.s.cthulhu && c !== this.s.martial);
    if (nxt !== undefined) cu.city = nxt;
  }
  this.log(`Cultista ${i + 1} viaja a ${CITIES[cu.city].name}.`);
};
Game.prototype.cultInfTotals = function (loc, i) {
  // Influencia del Cultista i vs. el jugador (con sus Agentes)
  const h = this.holder(loc); const mine = h.cubes['c' + i] || 0; const p = this.P[0];
  let pl = h.cubes[p.id] || 0; if (loc.t !== 'myth') pl += this.agentInfluence(p, loc.c);
  return { mine, pl };
};
Game.prototype.cultAdd = function (i, loc, n) {
  const cu = this.s.sol.cult[i]; const k = Math.min(n, cu.sup);
  if (k <= 0) { // sin cubos: recuperar todo el Limbo y falla
    cu.sup += this.s.limbo['c' + i]; this.s.limbo['c' + i] = 0; return false;
  }
  cu.sup -= k; const h = this.holder(loc); h.cubes['c' + i] = (h.cubes['c' + i] || 0) + k; return true;
};
Game.prototype.cultOp = function* (i, op, beh, extra) {
  const s = this.s, sol = s.sol, cu = sol.cult[i], cp = this.cultPower(i, beh); extra = extra || {};
  const infTotal = extra.inf !== undefined ? extra.inf : beh.inf + cp.inf;
  const ci = cu.city;
  switch (op) {
    case 'addCity': {
      const c = this.city(ci); if (c.ctl === 'c0' || c.ctl === 'c1') return false;
      const ok = this.cultAdd(i, { t: 'city', c: ci }, infTotal); this.log(`Cultista ${i + 1} añade Influencia a ${CITIES[ci].name}.`); return ok;
    }
    case 'addPrim': {
      if (!this.primaryAt(ci)) return false;
      const ok = this.cultAdd(i, { t: 'prim', c: ci }, infTotal); this.log(`Cultista ${i + 1} añade Influencia a la carta de ${CITIES[ci].name}.`); return ok;
    }
    case 'addMythos': {
      const row = s.row; if (!row.length) return false;
      let idx = row.findIndex(r => !r.cubes.c0 && !r.cubes.c1);
      if (idx < 0) idx = row.findIndex(r => !r.cubes['c' + i]);
      if (idx < 0) idx = 0;
      return this.cultAdd(i, { t: 'myth', i: idx }, infTotal);
    }
    case 'claimCity': {
      const order = this.pathFrom(ci);
      let target = null;
      for (const c of order) { const st = this.city(c); if (st.lock) continue; const t = this.cultInfTotals({ t: 'city', c }, i); if (t.mine > 0 && t.mine > t.pl && st.ctl !== 'c' + i) { target = c; break; } }
      if (target === null) {
        for (const c of order) { const st = this.city(c); const t = this.cultInfTotals({ t: 'city', c }, i); if (st.lock && t.mine > t.pl) { this.setLock({ t: 'city', c }, false); this.log(`Cultista ${i + 1} retira un Lock de ${CITIES[c].name}.`); return true; } }
        return false;
      }
      yield* this.cultClaimCity(i, target, beh); return true;
    }
    case 'claimPrim': {
      const order = this.pathFrom(ci);
      for (const c of order) { const st = this.city(c); if (!this.primaryAt(c) || st.plock) continue; const t = this.cultInfTotals({ t: 'prim', c }, i); if (t.mine > 0 && t.mine > t.pl) { yield* this.cultClaimPrim(i, c, beh); return true; } }
      for (const c of order) { const st = this.city(c); if (!this.primaryAt(c)) continue; const t = this.cultInfTotals({ t: 'prim', c }, i); if (st.plock && t.mine > t.pl) { this.setLock({ t: 'prim', c }, false); return true; } }
      return false;
    }
    case 'claimMythos': {
      const row = s.row;
      for (let k = 0; k < row.length; k++) { const r = row[k]; if (r.lock) continue; const t = this.cultInfTotals({ t: 'myth', i: k }, i); if (t.mine > 0 && t.mine > t.pl) { yield* this.cultClaimMythos(i, k, beh); return true; } }
      for (let k = 0; k < row.length; k++) { const r = row[k]; const t = this.cultInfTotals({ t: 'myth', i: k }, i); if (r.lock && t.mine > t.pl) { this.setLock({ t: 'myth', i: k }, false); return true; } }
      return false;
    }
    case 'skull': return yield* this.cultKill(i, beh, extra);
    case 'protect': return yield* this.cultProtect(i, beh, extra);
  }
  return false;
};
Game.prototype.cultKill = function* (i, beh, extra) {
  const s = this.s, sol = s.sol, cu = sol.cult[i], p = this.P[0], ci = cu.city;
  if (p.vp < 5) return false;
  const here = p.agents.filter(a => a.city === ci);
  const rec = here.filter(a => a.t === 'rec' && !(D.primary[a.g].name === 'Agent Harry Houdini') && (!a.rev || false));
  const mains = here.filter(a => a.t === 'main' && p.agents.length === 1);
  const cand = rec.concat(mains);
  if (!cand.length) return false;
  const cp = this.cultPower(i, beh);
  const pw = beh.power + cp.power + this.tokenPowerAt(ci) + (extra && extra.power || 0);
  if (pw < CITIES[ci].control) return false;
  let t = cand[0];
  if (rec.length > 1) t = yield* this.ask(p, 'target', 'El Cultista asesina: elige qué Agente reclutado cae.', rec.map(a => ({ v: a, label: this.agentName(a) })), { show: true });
  else if (rec.length === 1) t = rec[0];
  sol.elderVP += 1;
  if (t.t === 'main') { p.revealed = true; this.log('El Agente principal es asesinado.'); sol.endAfter = true; this.trigger('Agente principal asesinado'); return true; }
  p.agents.splice(p.agents.indexOf(t), 1); p.frames++; this.obliterate(p, t.card, { replace: true, reshuffle: true });
  this.log(`El Cultista ${i + 1} asesina a ${this.agentName(t)}. Elder One +1 PV.`); return true;
};
Game.prototype.cultProtect = function* (i, beh, extra) {
  const s = this.s, sol = s.sol, cu = sol.cult[i], ci = cu.city, c = this.city(ci);
  if (c.gate.st !== null) return false;
  const cp = this.cultPower(i, beh);
  const pw = beh.power + cp.power + this.tokenPowerAt(ci) + (extra && extra.power || 0);
  if (pw < CITIES[ci].gate) return false;
  c.gate = { st: 'protected', by: 'c' + i }; sol.elderVP += CITIES[ci].gate;
  this.log(`Cultista ${i + 1} protege el Gate de ${CITIES[ci].name}. Elder One +${CITIES[ci].gate} PV.`);
  yield* this.cultSanity(i); return true;
};
Game.prototype.cultSanity = function* (i) {
  const s = this.s, sol = s.sol; if (!s.bag.length) return;
  const t = s.bag.pop();
  if (t === 'I') { sol.ins++; this.log(`Prueba de cordura del Cultista ${i + 1}: locura (${sol.ins}).`); } else { s.removed.push('S'); this.log(`Prueba de cordura del Cultista ${i + 1}: cordura (la ficha se retira).`); }
};
Game.prototype.cultClaimCity = function* (i, ci, beh) {
  const s = this.s, sol = s.sol, st = this.city(ci), p = this.P[0];
  const loc = { t: 'city', c: ci };
  this.toLimbo(loc, 'c' + i); this.retrieveAllOthers(loc, 'c' + i);
  const cv = CITIES[ci].control;
  if (st.ctl === p.id) { delete p.control[ci]; this.addVP(p, -cv); }
  st.ctl = 'c' + i;
  if (s.locksLeft > 0 && !st.lock) { st.lock = true; s.locksLeft--; }
  sol.elderVP += cv; this.log(`Cultista ${i + 1} reclama ${CITIES[ci].name}. Elder One +${cv} PV.`);
  const res = this.cityCardFor(ci, p);
  let card = null;
  if (res) { card = res.card; if (res.from) this.takeCard(res.from, card); else s.cityCards.splice(s.cityCards.indexOf(card), 1); }
  if (card) { yield* this.cultIcons(i, defOf(card), beh); s.cityCards.push(card); }
};
Game.prototype.cultClaimPrim = function* (i, ci, beh, noReveal) {
  const s = this.s, sol = s.sol;
  const loc = { t: 'prim', c: ci };
  this.toLimbo(loc, 'c' + i); this.retrieveAllOthers(loc, 'c' + i);
  const card = this.city(ci).deck.shift();
  const d = D.primary[card.g];
  this.revealNext(ci, null);
  sol.claimed.push(card);
  this.log(`Cultista ${i + 1} reclama ${d.name} en ${CITIES[ci].name}.`);
  if (d.agent) sol.agentsClaimed++;
  if (d.sanity) sol.sanityCards++;
  yield* this.cultIcons(i, d, beh);
  s.removed.push(card);
  if (d.sanity) yield* this.cultSanity(i);
  return card;
};
Game.prototype.cultClaimMythos = function* (i, k, beh) {
  const s = this.s, sol = s.sol;
  const loc = { t: 'myth', i: k }; const r = s.row[k]; const d = D.mythos[r.card.g];
  this.toLimbo(loc, 'c' + i); this.retrieveAllOthers(loc, 'c' + i);
  s.row.splice(k, 1); sol.mythos.push(r.card);
  this.log(`Cultista ${i + 1} reclama el Mythos ${d.name}.`);
  yield* this.cultIcons(i, d, beh);
  sol.elderVP += 1; if (d.name === sol.elder) sol.elderVP += 3;
  if (d.sanity) sol.sanityCards++;
  if (!s.row.length) this.addMythosToRow(1);
  if (d.sanity) yield* this.cultSanity(i);
};
// iconos de una carta reclamada por un Cultista
Game.prototype.cultIcons = function* (i, def, beh) {
  const s = this.s, cu = s.sol.cult[i]; const cp = this.cultPower(i, beh);
  const cnt = t => (def.res || []).filter(r => r === t).length;
  // 1. influencia
  if (cnt('inf') > 0 && this.primaryAt(cu.city)) { this.cultAdd(i, { t: 'prim', c: cu.city }, cp.inf + cnt('inf')); }
  // 2. oro: viaje
  if (cnt('gold') > 0) yield* this.cultTravel(i, cp.gold + cnt('gold'));
  // 3. poder: proteger Gate
  if (cnt('power') > 0) yield* this.cultProtect(i, beh, { power: cnt('power') });
  // 4. Ritual (ambos sentidos) / 5. Investigación (reduce)
  const r = cnt('ritual+') + cnt('ritual-'); if (r) { s.ritual = Math.min(TRACK_END, s.ritual + r); this.checkTrackEnd(); }
  const v = cnt('invest+') + cnt('invest-'); if (v) s.invest = Math.max(0, s.invest - v);
};
Game.prototype.elderGoal = function () {
  const s = this.s, sol = s.sol;
  switch (sol.elder) {
    case 'Dagon': return s.ritual - s.invest >= 8;
    case 'Hastur': return sol.agentsClaimed >= 4;
    case 'Cthulhu': return s.cities.filter(c => !c.deck.length).length >= 5;
    case 'Nyarlathotep': return this.gateCount('protected') >= 5; // abiertos = protegidos
    case 'Yog-Sothoth': return sol.mythos.length >= 5;
    case 'The Black Goat': return sol.sanityCards >= 4;
  }
  return false;
};
// efectos de cultista propios de cada Elder One
Game.prototype.elderEffect = function* (i, beh) {
  const s = this.s, sol = s.sol, cu = sol.cult[i], cp = this.cultPower(i, beh), n = i; // n: 0 = Cultista 1
  const E = sol.elder;
  const primsFrom = () => this.pathFrom(cu.city).filter(c => this.primaryAt(c));
  switch (E) {
    case 'Dagon':
      if (i === 0) {
        for (let c = 0; c < NC; c++) { const st = this.city(c); if (st.lock && st.ctl !== 'c0' && st.ctl !== 'c1') { st.lock = false; s.locksLeft++; } }
        return yield* this.cultOp(i, 'claimCity', beh);
      }
      if (s.invest > 0) { s.invest--; return true; }
      s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
    case 'Hastur':
      if (i === 0) { let ok = false; for (const c of primsFrom().slice(0, 3)) { if (this.cultAdd(i, { t: 'prim', c }, 1)) ok = true; } return ok; }
      {
        for (const c of this.pathFrom(cu.city)) { if (this.primaryAt(c) && (this.city(c).pcubes['c' + i] || 0) >= 4) { yield* this.cultClaimPrim(i, c, beh); const top = s.cache.pop(); if (top) { const d = D.primary[top.g]; if (d.agent) sol.agentsClaimed++; if (d.sanity) sol.sanityCards++; yield* this.cultIcons(i, d, beh); s.removed.push(top); } return true; } }
        s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
      }
    case 'Cthulhu':
      if (i === 0) { let ok = false; for (const [a] of ADJ[cu.city]) if (this.primaryAt(a)) { if (this.cultAdd(i, { t: 'prim', c: a }, 1)) ok = true; } return ok; }
      {
        const c = this.pathFrom(cu.city).find(x => this.city(x).deck.length); if (c === undefined) return false;
        const card = this.city(c).deck.shift(); s.removed.push(card);
        const h = this.holder({ t: 'prim', c }); for (const k of Object.keys(h.cubes)) { this.s.limbo[k] = (this.s.limbo[k] || 0) + h.cubes[k]; delete h.cubes[k]; }
        this.revealNext(c, null); return true;
      }
    case 'Nyarlathotep':
      if (i === 0) {
        const c = this.pathFrom(cu.city).find(x => this.city(x).gate.st === null); if (c === undefined) return false;
        cu.city = c; s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
      }
      { const ok = yield* this.cultProtect(i, beh, { power: 2 }); if (!ok) { s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); } return true; }
    case 'Yog-Sothoth':
      if (i === 0) { cu.sup += s.limbo['c0']; s.limbo['c0'] = 0; let ok = false; s.row.forEach((r, k) => { if (this.cultAdd(i, { t: 'myth', i: k }, 1)) ok = true; }); return ok; }
      {
        const before = cu.sup; let moved = 0;
        const target = this.pathFrom(cu.city).find(c => this.primaryAt(c) && !this.city(c).plock && (this.cultInfTotals({ t: 'prim', c }, i).mine > this.cultInfTotals({ t: 'prim', c }, i).pl));
        if (target !== undefined) {
          const n = this.city(target).pcubes['c' + i] || 0; yield* this.cultClaimPrim(i, target, beh);
          // el cubo del Cultista que estaba en esa carta pasa a una carta Mythos disponible
          if (s.row.length) { const idx = s.row.findIndex(r => !r.cubes['c0'] && !r.cubes['c1']); this.cultAdd(i, { t: 'myth', i: idx < 0 ? 0 : idx }, n); }
          return true;
        }
        return this.cultAdd(i, { t: 'myth', i: Math.max(0, s.row.findIndex(r => !r.cubes['c0'] && !r.cubes['c1'])) }, 1);
      }
    case 'The Black Goat':
      if (i === 0) {
        const c = this.pathFrom(cu.city).find(x => this.primaryAt(x) && D.primary[this.primaryAt(x).g].sanity);
        if (c !== undefined) return this.cultAdd(i, { t: 'prim', c }, 1);
        s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
      }
      {
        this.addMythosToRow(1);
        const k = s.row.findIndex(r => D.mythos[r.card.g].sanity);
        if (k >= 0) return this.cultAdd(i, { t: 'myth', i: k }, 2);
        s.ritual = Math.min(TRACK_END, s.ritual + 1); this.checkTrackEnd(); return true;
      }
  }
  return false;
};

/* ===== API pública ===== */
Game.prototype.view = function () { return this.s; };
Game.replay = function (opts, responses) { const g = new Game(opts); for (const r of responses) g.respond(r); return g; };
const API = { Game, D, CITIES, NC, ROUTES, ADJ, defOf, hasMythos, TRACK_END, VP_BY_IDX, END_VP, CID, WEEKDAYS, CULT_PATH, pathCost, cardActs, amtOf };

if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.DPEngine=API;
})(typeof window!=='undefined'?window:globalThis);
