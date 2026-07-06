package com.renourish.service;

import com.renourish.dto.FoodDto.*;
import com.renourish.model.Food;
import com.renourish.model.User;
import com.renourish.repository.FoodRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class FoodService {

    @Autowired private FoodRepository foodRepository;
    @Autowired private com.renourish.repository.FoodRequestRepository requestRepository;

    public FoodResponse addFood(FoodRequest req, User donor) {
        Food food = new Food();
        food.setName(req.getName());
        food.setDescription(req.getDescription());
        food.setCategory(req.getCategory());
        food.setQuantity(req.getQuantity());
        food.setLocationAddress(req.getLocationAddress());
        food.setLatitude(req.getLatitude());
        food.setLongitude(req.getLongitude());
        food.setExpiryTime(req.getExpiryTime());
        food.setStatus(Food.FoodStatus.AVAILABLE);
        food.setDonor(donor);
        food = foodRepository.save(food);
        return toResponse(food);
    }

    public List<FoodResponse> getAllAvailable() {
        return foodRepository
                .findByStatusOrderByCreatedAtDesc(Food.FoodStatus.AVAILABLE)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<FoodResponse> getAll() {
        List<Food> foods = foodRepository.findAll();
        System.out.println("[DEBUG] Found " + foods.size() + " food items in repository");
        return foods.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public FoodResponse getById(Long id) {
        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Food listing not found: " + id));
        return toResponse(food);
    }

    public List<FoodResponse> getByDonor(Long donorId) {
        return foodRepository.findByDonorIdOrderByCreatedAtDesc(donorId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public FoodResponse toResponse(Food food) {
        FoodResponse r = new FoodResponse();
        r.setId(food.getId());
        r.setName(food.getName());
        r.setDescription(food.getDescription());
        r.setCategory(food.getCategory());
        r.setQuantity(food.getQuantity());
        r.setLocationAddress(food.getLocationAddress());
        r.setLatitude(food.getLatitude());
        r.setLongitude(food.getLongitude());
        r.setExpiryTime(food.getExpiryTime() != null ? food.getExpiryTime().toString() : null);
        r.setStatus(food.getStatus().name());
        r.setDonorId(food.getDonor().getId());
        r.setDonorName(food.getDonor().getName());
        r.setCreatedAt(food.getCreatedAt() != null ? food.getCreatedAt().toString() : null);
        
        // Find associated request ID if it exists
        requestRepository.findByFoodId(food.getId()).stream().findFirst().ifPresent(req -> {
            r.setRequestId(req.getId());
        });
        
        return r;
    }

    // Internal: update food status
    public void updateStatus(Long foodId, Food.FoodStatus status) {
        Food food = foodRepository.findById(foodId)
                .orElseThrow(() -> new IllegalArgumentException("Food not found: " + foodId));
        food.setStatus(status);
        foodRepository.save(food);
    }

    public void deleteFood(Long id, User donor) {
        Food food = foodRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Food not found: " + id));
        if (!food.getDonor().getId().equals(donor.getId())) {
            throw new IllegalStateException("You can only delete your own food listings.");
        }
        foodRepository.delete(food);
    }
}
