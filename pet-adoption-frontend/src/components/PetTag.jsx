import { useState } from "react";
import { fmtAge, speciesEmoji } from "../api.js";
import { usePetPhoto } from "../breedPhotos.js";

export function PetPhoto({ pet }) {
  // If the pet's own photo link is broken, fall back to a photo of its breed.
  const [ownFailed, setOwnFailed] = useState(false);
  const [breedFailed, setBreedFailed] = useState(false);
  const src = usePetPhoto({ ...pet, imageUrl: ownFailed ? null : pet.imageUrl });

  if (!src || breedFailed) {
    return (
      <span className="photo-fallback" aria-hidden="true">
        {speciesEmoji(pet.species)}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={pet.breed ? `${pet.name}, ${pet.breed}` : pet.name}
      loading="lazy"
      onError={() => (src === pet.imageUrl && !ownFailed ? setOwnFailed(true) : setBreedFailed(true))}
    />
  );
}

/** A pet shown as a kennel tag. */
export default function PetTag({ pet, onOpen }) {
  const facts = [pet.breed || pet.species, fmtAge(pet.ageInMonths), pet.gender].filter(Boolean);
  return (
    <article className="tag">
      <div className="tag-photo">
        <PetPhoto pet={pet} />
        <span className="pet-availability">Available to adopt</span>
        <span className="pet-save" aria-hidden="true">♡</span>
      </div>
      <div className="pet-card-content">
        <div className="pet-card-heading"><h3>{pet.name}</h3><span aria-label="Pet">🐾</span></div>
        <p className="pet-card-meta">{facts.join(" · ") || "Ready to meet you"}</p>
        <p className="pet-card-description">{pet.description || "A lovely companion is waiting to meet their new family."}</p>
        <button className="pet-card-action" onClick={() => onOpen(pet)}>Meet {pet.name}<span aria-hidden="true">→</span></button>
      </div>
    </article>
  );
}
