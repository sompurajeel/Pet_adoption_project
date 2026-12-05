import { useEffect, useState } from "react";

/**
 * Breed photos
 * ------------
 * Pets without their own photo link get a representative photo of their breed.
 * Photos come from the lead image of the breed's Wikipedia article (Wikimedia Commons),
 * looked up through Wikipedia's public summary API (no key needed, CORS enabled).
 *
 * Add or fix a breed by editing TITLES below: the key is the breed in lower case,
 * the value is the Wikipedia article title (or a list of titles to try in order).
 * Breeds not listed here are looked up by their own name.
 */
const TITLES = {
  // Dogs
  "labrador retriever": "Labrador Retriever",
  "golden retriever": "Golden Retriever",
  "german shepherd": "German Shepherd",
  beagle: "Beagle",
  pug: "Pug",
  "siberian husky": "Siberian Husky",
  "indian pariah": ["Indian pariah dog"],
  "shih tzu": "Shih Tzu",
  rottweiler: "Rottweiler",
  dachshund: "Dachshund",
  "cocker spaniel": ["English Cocker Spaniel", "American Cocker Spaniel"],
  doberman: "Dobermann",
  // Cats
  persian: "Persian cat",
  siamese: "Siamese cat",
  "maine coon": "Maine Coon",
  bengal: "Bengal cat",
  "british shorthair": "British Shorthair",
  "indian domestic shorthair": ["Domestic short-haired cat", "Indian cat"],
  ragdoll: "Ragdoll",
  abyssinian: "Abyssinian cat",
  // Rabbits
  "holland lop": "Holland Lop",
  "mini rex": ["Mini Rex", "Rex rabbit"],
  "netherland dwarf": "Netherland Dwarf rabbit",
  // Birds
  budgerigar: "Budgerigar",
  cockatiel: "Cockatiel",
  "indian ringneck parakeet": ["Rose-ringed parakeet"],
  // Small pets
  american: "American guinea pig",
  syrian: "Golden hamster",
};

/** Fallback articles by species, used when a breed has no usable photo. */
const SPECIES_TITLES = {
  dog: "Dog",
  cat: "Cat",
  rabbit: "Rabbit",
  bird: "Bird",
  "guinea pig": "Guinea pig",
  hamster: "Hamster",
};

const cache = new Map(); // key -> url | null
const pending = new Map(); // key -> Promise

async function leadImage(title) {
  const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`);
  if (!res.ok) return null;
  const data = await res.json();
  if (data.type === "disambiguation") return null;
  return data.thumbnail?.source || null;
}

function candidates(species, breed) {
  const b = (breed || "").trim().toLowerCase();
  const s = (species || "").trim().toLowerCase();
  const list = [];
  if (b) {
    list.push(...[].concat(TITLES[b] || []));
    // A bare breed name can be ambiguous (e.g. "American"), so qualify it with the species too.
    if (!TITLES[b]) list.push(breed.trim(), `${breed.trim()} ${species || ""}`.trim());
  }
  if (SPECIES_TITLES[s]) list.push(SPECIES_TITLES[s]);
  return list;
}

/** Resolve a photo URL for a species + breed. Resolves to null if nothing is found. */
export function breedPhotoUrl(species, breed) {
  const key = `${(species || "").toLowerCase()}|${(breed || "").toLowerCase()}`;
  if (cache.has(key)) return Promise.resolve(cache.get(key));
  if (pending.has(key)) return pending.get(key);

  const job = (async () => {
    for (const title of candidates(species, breed)) {
      try {
        const url = await leadImage(title);
        if (url) return url;
      } catch {
        /* network hiccup: try the next candidate */
      }
    }
    return null;
  })().then((url) => {
    cache.set(key, url);
    pending.delete(key);
    return url;
  });

  pending.set(key, job);
  return job;
}

/**
 * The photo to show for a pet: its own imageUrl if it has one,
 * otherwise a photo of its breed (null while loading or if none was found).
 */
export function usePetPhoto(pet) {
  const own = pet.imageUrl || null;
  const [found, setFound] = useState(null);

  useEffect(() => {
    if (own) return undefined;
    let live = true;
    breedPhotoUrl(pet.species, pet.breed).then((url) => live && setFound(url));
    return () => {
      live = false;
    };
  }, [own, pet.species, pet.breed]);

  return own || found;
}
