package com.petcare.petservice.config;

import com.petcare.petservice.entity.Pet;
import com.petcare.petservice.entity.PetStatus;
import com.petcare.petservice.repository.PetRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Adds sample pets of many species and breeds on startup. Safe to run repeatedly:
 * a pet is only inserted when one with the same name and breed already exists.
 *
 * Pets are spread across the shelter ids in app.seed.shelter-ids (default 1-8),
 * which match the sample shelters created by shelter-service's ShelterSeeder on a fresh database.
 * Disable with app.seed.enabled=false.
 */
@Configuration
public class PetSeeder {

    private record Sample(String name, String species, String breed, int ageInMonths, String gender, String description) {}

    private static final List<Sample> SAMPLES = List.of(
            // Dogs
            new Sample("Max", "Dog", "Labrador Retriever", 24, "Male", "Friendly and energetic, loves fetch and water. Great with kids and other dogs."),
            new Sample("Bella", "Dog", "Golden Retriever", 18, "Female", "Gentle and affectionate family dog, already house-trained and vaccinated."),
            new Sample("Charlie", "Dog", "German Shepherd", 36, "Male", "Loyal and intelligent. Knows basic commands and needs an active home."),
            new Sample("Daisy", "Dog", "Beagle", 14, "Female", "Curious and playful scent-hound who loves long walks."),
            new Sample("Rocky", "Dog", "Pug", 30, "Male", "Relaxed lap-dog with a big personality. Happy in apartments."),
            new Sample("Luna", "Dog", "Siberian Husky", 20, "Female", "Striking blue eyes and lots of stamina. Best with an experienced owner."),
            new Sample("Cooper", "Dog", "Indian Pariah", 12, "Male", "Smart, healthy and hardy desi pup. Quick to learn and very loyal."),
            new Sample("Coco", "Dog", "Shih Tzu", 40, "Female", "Calm, cuddly companion who enjoys grooming and quiet evenings."),
            new Sample("Duke", "Dog", "Rottweiler", 48, "Male", "A gentle giant with a protective streak. Needs firm, kind training."),
            new Sample("Milo", "Dog", "Dachshund", 16, "Male", "Bold and funny little dog who loves burrowing under blankets."),
            new Sample("Ruby", "Dog", "Cocker Spaniel", 28, "Female", "Sweet-natured and eager to please. Gets along with everyone."),
            new Sample("Zeus", "Dog", "Doberman", 32, "Male", "Sleek, athletic and devoted. Thrives on training and exercise."),
            // Cats
            new Sample("Oliver", "Cat", "Persian", 22, "Male", "Quiet and regal with a silky coat. Enjoys lounging and gentle brushing."),
            new Sample("Lily", "Cat", "Siamese", 15, "Female", "Talkative and affectionate. Will follow you from room to room."),
            new Sample("Simba", "Cat", "Maine Coon", 26, "Male", "Large, fluffy gentle giant who gets along well with dogs."),
            new Sample("Nala", "Cat", "Bengal", 18, "Female", "Active and playful with striking spots. Loves climbing and puzzle toys."),
            new Sample("Smokey", "Cat", "British Shorthair", 34, "Male", "Easygoing, plush-coated cat. Happy to nap beside you all day."),
            new Sample("Mittens", "Cat", "Indian Domestic Shorthair", 9, "Female", "Playful kitten, litter-trained and used to being handled."),
            new Sample("Shadow", "Cat", "Ragdoll", 30, "Male", "Docile and affectionate, goes limp in your arms when picked up."),
            new Sample("Cleo", "Cat", "Abyssinian", 20, "Female", "Curious, athletic and clever. Needs plenty of play."),
            // Rabbits
            new Sample("Thumper", "Rabbit", "Holland Lop", 10, "Male", "Floppy-eared and friendly. Enjoys fresh greens and gentle petting."),
            new Sample("Snowball", "Rabbit", "Mini Rex", 8, "Female", "Velvety-soft coat and calm temperament. Litter-trained."),
            new Sample("Clover", "Rabbit", "Netherland Dwarf", 12, "Female", "Tiny and spirited. Needs a rabbit-proofed space to hop around."),
            // Birds
            new Sample("Kiwi", "Bird", "Budgerigar", 11, "Male", "Cheerful little talker who is learning to whistle tunes."),
            new Sample("Sunny", "Bird", "Cockatiel", 24, "Female", "Sweet and sociable, enjoys head scratches and music."),
            new Sample("Rio", "Bird", "Indian Ringneck Parakeet", 36, "Male", "Bright green and very smart. Needs daily interaction and toys."),
            // Other
            new Sample("Peanut", "Guinea Pig", "American", 9, "Male", "Gentle and chatty. Happiest with a guinea pig friend and fresh veg."),
            new Sample("Biscuit", "Hamster", "Syrian", 6, "Female", "Nocturnal and curious, loves her wheel and tunnels.")
    );

    @Bean
    CommandLineRunner seedPets(PetRepository repository,
                               @Value("${app.seed.enabled:true}") boolean enabled,
                               @Value("${app.seed.shelter-ids:1,2,3,4,5,6,7,8}") String shelterIds) {
        return args -> {
            if (!enabled) {
                return;
            }
            List<Long> shelters = Arrays.stream(shelterIds.split(","))
                    .map(String::trim).filter(s -> !s.isEmpty()).map(Long::valueOf).toList();
            Set<String> existing = repository.findAll().stream()
                    .map(p -> key(p.getName(), p.getBreed()))
                    .collect(Collectors.toSet());

            int added = 0;
            for (int i = 0; i < SAMPLES.size(); i++) {
                Sample s = SAMPLES.get(i);
                if (existing.contains(key(s.name(), s.breed()))) {
                    continue;
                }
                repository.save(Pet.builder()
                        .name(s.name())
                        .species(s.species())
                        .breed(s.breed())
                        .ageInMonths(s.ageInMonths())
                        .gender(s.gender())
                        .description(s.description())
                        .shelterId(shelters.isEmpty() ? null : shelters.get(i % shelters.size()))
                        .status(PetStatus.AVAILABLE)
                        .build());
                added++;
            }
            if (added > 0) {
                System.out.println("Seeded " + added + " sample pets");
            }
        };
    }

    private static String key(String name, String breed) {
        return (name + "|" + breed).toLowerCase();
    }
}
