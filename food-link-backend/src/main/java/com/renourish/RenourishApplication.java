package com.renourish;

import com.renourish.model.Food;
import com.renourish.model.User;
import com.renourish.repository.FoodRepository;
import com.renourish.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class RenourishApplication {
    public static void main(String[] args) {
        SpringApplication.run(RenourishApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedData(UserRepository userRepo, FoodRepository foodRepo, PasswordEncoder encoder) {
        return args -> {
            if (userRepo.count() == 0) {
                User donor = new User();
                donor.setName("Demo Donor");
                donor.setEmail("donor@example.com");
                donor.setPassword(encoder.encode("password"));
                donor.setRole(User.AppRole.DONOR);
                userRepo.save(donor);

                User ngo = new User();
                ngo.setName("Demo NGO");
                ngo.setEmail("ngo@example.com");
                ngo.setPassword(encoder.encode("password"));
                ngo.setRole(User.AppRole.NGO);
                userRepo.save(ngo);

                User volunteer = new User();
                volunteer.setName("Demo Volunteer");
                volunteer.setEmail("volunteer@example.com");
                volunteer.setPassword(encoder.encode("password"));
                volunteer.setRole(User.AppRole.VOLUNTEER);
                userRepo.save(volunteer);

                Food f1 = new Food();
                f1.setName("Fresh Vegetables");
                f1.setDescription("A box of mixed seasonal vegetables");
                f1.setCategory("Produce");
                f1.setQuantity("5 kg");
                f1.setLocationAddress("123 Main St, New Delhi");
                f1.setStatus(Food.FoodStatus.AVAILABLE);
                f1.setDonor(donor);
                foodRepo.save(f1);

                Food f2 = new Food();
                f2.setName("Rice and Dal");
                f2.setDescription("Cooked meals for about 10 people");
                f2.setCategory("Cooked Food");
                f2.setQuantity("10 plates");
                f2.setLocationAddress("456 Park Avenue, Mumbai");
                f2.setStatus(Food.FoodStatus.AVAILABLE);
                f2.setDonor(donor);
                foodRepo.save(f2);
            }
        };
    }
}
