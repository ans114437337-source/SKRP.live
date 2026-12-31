import { MongoClient } from 'mongodb';

const COLLECTION_NAME = 'userbases';
let clientPromise;

function hasExplicitDatabase(uri) {
  const authorityAndPath = uri.replace(/^mongodb(?:\+srv)?:\/\//i, '').split(/[?#]/, 1)[0];
  const slash = authorityAndPath.lastIndexOf('/');
  return slash >= 0 && authorityAndPath.slice(slash + 1).trim().length > 0;
}

export function dataConfigurationReady(env = process.env) {
  return Boolean(env.SOUTHKING_MONGODB_URI && env.SOUTHKING_GUILD_ID && /^\d{15,22}$/.test(env.SOUTHKING_GUILD_ID) && hasExplicitDatabase(env.SOUTHKING_MONGODB_URI));
}

async function getCollection() {
  const uri = process.env.SOUTHKING_MONGODB_URI;
  if (!dataConfigurationReady()) throw new Error('game_data_not_configured');
  if (!clientPromise) {
    const client = new MongoClient(uri, {
      appName: 'SouthKingRP-Web',
      serverSelectionTimeoutMS: 7000,
      connectTimeoutMS: 7000,
      maxPoolSize: 5,
      readPreference: 'secondaryPreferred'
    });
    clientPromise = client.connect().then(connected => connected.db().collection(COLLECTION_NAME)).catch(error => {
      clientPromise = undefined;
      throw error;
    });
  }
  return clientPromise;
}

export async function findGameUser(discordId) {
  const collection = await getCollection();
  return collection.findOne(
    { guild: process.env.SOUTHKING_GUILD_ID, user: discordId },
    { projection: { _id: 0, guild: 1, user: 1, characters: 1, phone: 1 } }
  );
}

export function acceptedCharacters(userRecord) {
  if (!Array.isArray(userRecord?.characters)) return [];
  return userRecord.characters.flatMap((character, index) => {
    const identity = character?.id;
    if (!identity?.first || identity.accepted !== true) return [];
    const first = safeText(identity.first, 80);
    const last = safeText(identity.last, 80);
    return [{
      index,
      first,
      last,
      fullName: [first, last].filter(Boolean).join(' '),
      birthday: safeText(identity.date, 80),
      place: safeText(identity.place, 80),
      gender: safeText(identity.gender, 32),
      number: Number.isFinite(Number(identity.number)) ? Number(identity.number) : null,
      job: safeText(identity.job, 60)
    }];
  });
}

export function summarizeInventory(items) {
  if (!Array.isArray(items)) return [];
  return items.slice(0, 200).map((entry, index) => {
    if (typeof entry === 'string') return { id: String(index), name: safeText(entry, 100), quantity: null };
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
    const name = entry.name ?? entry.itemName ?? entry.item ?? entry.label ?? entry.title;
    const quantity = entry.amount ?? entry.count ?? entry.quantity;
    return {
      id: String(index),
      name: safeText(name, 100) || `عنصر ${index + 1}`,
      quantity: Number.isFinite(Number(quantity)) ? Math.max(0, Number(quantity)) : null
    };
  }).filter(Boolean);
}

function safeText(value, limit) {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return String(value).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, limit);
}

export function selectedCharacterData(userRecord, characterIndex) {
  const character = Array.isArray(userRecord?.characters) ? userRecord.characters[characterIndex] : null;
  if (!character?.id?.first || character.id.accepted !== true) return null;
  const identity = character.id;
  return {
    character: acceptedCharacters(userRecord).find(item => item.index === characterIndex) || null,
    balance: {
      cash: Number.isFinite(Number(character.cash)) ? Number(character.cash) : 0,
      bank: Number.isFinite(Number(character.bank)) ? Number(character.bank) : 0
    },
    inventory: summarizeInventory(character.inv)
  };
}

// الجوال يفتح فقط إذا كان غرض الجوال (المشترى من البوت) في حقيبة الشخصية المختارة.
export function canOpenPhone(userRecord, characterIndex, env = process.env) {
  const character = userRecord?.characters?.[characterIndex];
  if (character?.id?.accepted !== true || !Array.isArray(character.inv)) return false;
  const names = (env.SOUTHKING_PHONE_ITEM || 'phone,جوال,الهاتف المحمول')
    .split(',')
    .map(n => n.trim().toLowerCase().replace(/\s+/g, ' '))
    .filter(Boolean);

  function matchesName(raw) {
    const itemName = String(raw ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!itemName) return false;
    return names.some(n => itemName === n || itemName.includes(n) || n.includes(itemName));
  }

  return character.inv.some(e => {
    // حالة 1: العنصر نص مباشر مثل "الهاتف المحمول"
    if (typeof e === 'string') return matchesName(e);

    // حالة 2: العنصر object
    if (!e || typeof e !== 'object' || Array.isArray(e)) return false;

    const rawName = e.item ?? e.name ?? e.itemName ?? e.label ?? e.title ?? e.id ?? e.item_name ?? '';
    if (!matchesName(rawName)) return false;

    // الكمية (لو ما فيه حقل كمية نعتبرها 1)
    const count = Number(e.count ?? e.amount ?? e.quantity ?? e.qty ?? 1);
    return count > 0;
  });
}

export const collectionName = COLLECTION_NAME;
