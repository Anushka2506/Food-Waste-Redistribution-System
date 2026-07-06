package com.renourish.repository;

import com.renourish.model.FoodRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FoodRequestRepository extends JpaRepository<FoodRequest, Long> {
    // NGO: all requests I made
    List<FoodRequest> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);
    // Donor: requests on my food listings
    @Query("SELECT r FROM FoodRequest r WHERE r.food.donor.id = :donorId ORDER BY r.createdAt DESC")
    List<FoodRequest> findByFoodDonorIdOrderByCreatedAtDesc(Long donorId);
    // Volunteer: all approved requests (ready for pickup)
    List<FoodRequest> findByStatusOrderByCreatedAtDesc(FoodRequest.RequestStatus status);
    List<FoodRequest> findByFoodId(Long foodId);
}
