package com.petadoption.shelter.config;

import com.petadoption.shelter.entity.Shelter;
import com.petadoption.shelter.repository.ShelterRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Adds sample approved shelters on startup. Safe to run repeatedly:
 * a shelter is only inserted when none with the same name exists.
 * Disable with app.seed.enabled=false.
 */
@Configuration
public class ShelterSeeder {

    private record Sample(String name, String email, String phone, String address, String description) {}

    private static final List<Sample> SAMPLES = List.of(
            new Sample("Happy Paws Shelter", "contact@happypaws.example", "+91 98450 11201",
                    "12 MG Road, Bengaluru, Karnataka 560001",
                    "A community shelter caring for rescued dogs and cats, with vaccinations and neutering before every adoption."),
            new Sample("Safe Haven Animal Rescue", "hello@safehaven.example", "+91 98860 22302",
                    "45 Anna Salai, Chennai, Tamil Nadu 600002",
                    "Rescue and rehabilitation for street animals, with a focus on injured and senior pets."),
            new Sample("Whisker & Tail Sanctuary", "info@whiskertail.example", "+91 99200 33403",
                    "8 Linking Road, Bandra West, Mumbai, Maharashtra 400050",
                    "A cat-first sanctuary that also homes rabbits and small pets in a calm indoor setting."),
            new Sample("Golden Retriever Rescue India", "adopt@goldenrescue.example", "+91 98100 44504",
                    "23 Connaught Place, New Delhi 110001",
                    "Specialist rescue for retrievers, labradors and other large breeds surrendered or abandoned."),
            new Sample("Second Chance Pet Home", "team@secondchance.example", "+91 98480 55605",
                    "17 Banjara Hills, Hyderabad, Telangana 500034",
                    "Gives abandoned pets a second chance, with foster-to-adopt options for first-time owners."),
            new Sample("Furry Friends Foundation", "support@furryfriends.example", "+91 98330 66706",
                    "5 Park Street, Kolkata, West Bengal 700016",
                    "A volunteer-run foundation running adoption drives and free pet-care workshops every month."),
            new Sample("Paw Patrol Rescue Pune", "rescue@pawpatrol.example", "+91 98220 77807",
                    "31 FC Road, Shivajinagar, Pune, Maharashtra 411005",
                    "Rapid-response rescue team that rehomes dogs, puppies and kittens across the Pune area."),
            new Sample("Feathers & Fur Haven", "care@feathersfur.example", "+91 98950 88908",
                    "9 MG Road, Kochi, Kerala 682016",
                    "A mixed shelter with dedicated spaces for birds, rabbits, cats and dogs.")
    );

    @Bean
    CommandLineRunner seedShelters(ShelterRepository repository,
                                   @org.springframework.beans.factory.annotation.Value("${app.seed.enabled:true}") boolean enabled) {
        return args -> {
            if (!enabled) {
                return;
            }
            List<String> existing = repository.findAll().stream().map(Shelter::getName).toList();
            int added = 0;
            for (Sample s : SAMPLES) {
                if (existing.contains(s.name())) {
                    continue;
                }
                Shelter shelter = new Shelter();
                shelter.setName(s.name());
                shelter.setEmail(s.email());
                shelter.setPhone(s.phone());
                shelter.setAddress(s.address());
                shelter.setDescription(s.description());
                shelter.setApprovalStatus("APPROVED");
                repository.save(shelter);
                added++;
            }
            if (added > 0) {
                System.out.println("Seeded " + added + " sample shelters");
            }
        };
    }
}
