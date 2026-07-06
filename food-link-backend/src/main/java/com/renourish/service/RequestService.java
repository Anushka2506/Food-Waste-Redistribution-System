package com.renourish.service;

import com.renourish.dto.RequestDto.*;
import com.renourish.model.Food;
import com.renourish.model.FoodRequest;
import com.renourish.model.User;
import com.renourish.repository.FoodRepository;
import com.renourish.repository.FoodRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class RequestService {

    @Autowired private FoodRequestRepository requestRepository;
    @Autowired private FoodRepository foodRepository;
    @Autowired private com.renourish.repository.DeliveryRepository deliveryRepository;

    public RequestResponse createRequest(CreateRequest req, User requester) {
        Food food = foodRepository.findById(req.getFoodId())
                .orElseThrow(() -> new IllegalArgumentException("Food not found: " + req.getFoodId()));

        if (food.getStatus() != Food.FoodStatus.AVAILABLE) {
            throw new IllegalStateException("This food is no longer available.");
        }

        FoodRequest request = new FoodRequest();
        request.setFood(food);
        request.setRequester(requester);
        request.setMessage(req.getMessage() != null ? req.getMessage() : "");
        request.setStatus(FoodRequest.RequestStatus.REQUESTED);
        request = requestRepository.save(request);

        // Mark food as requested
        food.setStatus(Food.FoodStatus.REQUESTED);
        foodRepository.save(food);

        return toResponse(request);
    }

    public RequestResponse acceptRequest(Long requestId, User volunteer) {
        FoodRequest request = getRequestOrThrow(requestId);
        if (request.getStatus() != FoodRequest.RequestStatus.REQUESTED) {
            throw new IllegalStateException("This request is already accepted or delivered.");
        }
        request.setStatus(FoodRequest.RequestStatus.ACCEPTED);
        // In a real app, we'd save the volunteerId in a delivery entity or request field
        // But for now we just update status to ACCEPTED
        return toResponse(requestRepository.save(request));
    }

    public RequestResponse completeRequest(Long requestId) {
        FoodRequest request = getRequestOrThrow(requestId);
        request.setStatus(FoodRequest.RequestStatus.DELIVERED);
        request = requestRepository.save(request);

        request.getFood().setStatus(Food.FoodStatus.DELIVERED);
        foodRepository.save(request.getFood());

        return toResponse(request);
    }

    public List<RequestResponse> getRequestsForUser(User user) {
        List<FoodRequest> requests;
        switch (user.getRole()) {
            case DONOR:
                requests = requestRepository.findByFoodDonorIdOrderByCreatedAtDesc(user.getId());
                break;
            case NGO:
                requests = requestRepository.findByRequesterIdOrderByCreatedAtDesc(user.getId());
                break;
            case VOLUNTEER:
                // Volunteers see ALL requests
                requests = requestRepository.findAll();
                break;
            default:
                throw new IllegalStateException("Unknown role: " + user.getRole());
        }
        return requests.stream().map(this::toResponse).collect(Collectors.toList());
    }

    private FoodRequest getRequestOrThrow(Long id) {
        return requestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Request not found: " + id));
    }

    private RequestResponse toResponse(FoodRequest req) {
        RequestResponse r = new RequestResponse();
        r.setId(req.getId());
        r.setStatus(req.getStatus().name());
        r.setMessage(req.getMessage());
        r.setCreatedAt(req.getCreatedAt() != null ? req.getCreatedAt().toString() : null);
        r.setFoodId(req.getFood().getId());
        r.setFoodName(req.getFood().getName());
        r.setFoodQuantity(req.getFood().getQuantity());
        r.setFoodLocation(req.getFood().getLocationAddress());
        r.setRequesterId(req.getRequester().getId());
        r.setRequesterName(req.getRequester().getName());

        // Optional: delivery info
        deliveryRepository.findByRequestId(req.getId()).ifPresent(d -> {
            r.setDeliveryStatus(d.getStatus().name().toLowerCase());
        });

        return r;
    }
}
