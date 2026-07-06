package com.renourish.repository;

import com.renourish.model.Food;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodRepository extends JpaRepository<Food, Long> {
    List<Food> findByStatusOrderByCreatedAtDesc(Food.FoodStatus status);
    List<Food> findByDonorIdOrderByCreatedAtDesc(Long donorId);
}
