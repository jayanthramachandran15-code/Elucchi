import beaverBody from '../../assests/avatars/rig-parts/beaver-artificer-body.webp';
import beaverHead from '../../assests/avatars/rig-parts/beaver-artificer-head.webp';
import bearBody from '../../assests/avatars/rig-parts/bear-paladin-body.webp';
import bearHead from '../../assests/avatars/rig-parts/bear-paladin-head.webp';
import blackCatBody from '../../assests/avatars/rig-parts/black-cat-rogue-body.webp';
import blackCatHead from '../../assests/avatars/rig-parts/black-cat-rogue-head.webp';
import catBody from '../../assests/avatars/rig-parts/cat-monk-body.webp';
import catHead from '../../assests/avatars/rig-parts/cat-monk-head.webp';
import deerBody from '../../assests/avatars/rig-parts/deer-druid-body.webp';
import deerHead from '../../assests/avatars/rig-parts/deer-druid-head.webp';
import owlBody from '../../assests/avatars/rig-parts/owl-mage-body.webp';
import owlHead from '../../assests/avatars/rig-parts/owl-mage-head.webp';
import rabbitBody from '../../assests/avatars/rig-parts/rabbit-sorcerer-body.webp';
import rabbitHead from '../../assests/avatars/rig-parts/rabbit-sorcerer-head.webp';
import squirrelBody from '../../assests/avatars/rig-parts/squirrel-bard-body.webp';
import squirrelHead from '../../assests/avatars/rig-parts/squirrel-bard-head.webp';
import wolfBody from '../../assests/avatars/rig-parts/wolf-warrior-body.webp';
import wolfHead from '../../assests/avatars/rig-parts/wolf-warrior-head.webp';

export const PORTRAIT_RIG_ARTWORK: Record<string, { body: string; head: string }> = {
  'owl-mage': { body: owlBody, head: owlHead },
  'deer-druid': { body: deerBody, head: deerHead },
  'beaver-artificer': { body: beaverBody, head: beaverHead },
  'squirrel-bard': { body: squirrelBody, head: squirrelHead },
  'rabbit-sorcerer': { body: rabbitBody, head: rabbitHead },
  'bear-paladin': { body: bearBody, head: bearHead },
  'cat-monk': { body: catBody, head: catHead },
  'wolf-warrior': { body: wolfBody, head: wolfHead },
  'black-cat-rogue': { body: blackCatBody, head: blackCatHead },
};
