package com.renourish.service;

import com.renourish.model.Delivery;
import com.renourish.model.FoodRequest;
import com.renourish.model.User;
import com.renourish.repository.DeliveryRepository;
import com.renourish.repository.FoodRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@SuppressWarnings("null")
public class DeliveryService {

    @Autowired private DeliveryRepository deliveryRepository;
    @Autowired private FoodRequestRepository requestRepository;
    @Autowired private RequestService requestService;

    public Map<String, Object> claimDelivery(Long requestId, User volunteer) {
        FoodRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Request not found: " + requestId));

        if (request.getStatus() != FoodRequest.RequestStatus.REQUESTED) {
            throw new IllegalStateException("This request is not ready for delivery.");
        }
        if (deliveryRepository.findByRequestId(requestId).isPresent()) {
            throw new IllegalStateException("This delivery is already claimed.");
        }

        Delivery delivery = new Delivery();
        delivery.setRequest(request);
        delivery.setVolunteer(volunteer);
        delivery.setStatus(Delivery.DeliveryStatus.CLAIMED);
        delivery = deliveryRepository.save(delivery);

        // Update request status to ACCEPTED
        request.setStatus(FoodRequest.RequestStatus.ACCEPTED);
        requestRepository.save(request);

        return toMap(delivery);
    }

    public Map<String, Object> updateStatus(Long deliveryId, String status, User volunteer) {
        Delivery delivery = deliveryRepository.findById(deliveryId)
                .orElseThrow(() -> new IllegalArgumentException("Delivery not found: " + deliveryId));

        if (!delivery.getVolunteer().getId().equals(volunteer.getId())) {
            throw new IllegalStateException("This is not your delivery.");
        }

        Delivery.DeliveryStatus newStatus = Delivery.DeliveryStatus.valueOf(status.toUpperCase());
        delivery.setStatus(newStatus);
        delivery = deliveryRepository.save(delivery);

        if (newStatus == Delivery.DeliveryStatus.COMPLETED) {
            requestService.completeRequest(delivery.getRequest().getId());
        }

        return toMap(delivery);
    }

    public Map<String, Object> completeDelivery(Long deliveryId, User volunteer) {
        return updateStatus(deliveryId, "COMPLETED", volunteer);
    }

    public List<Map<String, Object>> getMyDeliveries(User volunteer) {
        return deliveryRepository.findByVolunteerIdOrderByCreatedAtDesc(volunteer.getId())
                .stream()
                .map(this::toMap)
                .collect(Collectors.toList());
    }

    private Map<String, Object> toMap(Delivery d) {
        Map<String, Object> map = new java.util.HashMap<>();
        map.put("id", d.getId());
        map.put("status", d.getStatus().name().toLowerCase());
        map.put("requestId", d.getRequest().getId());
        map.put("foodName", d.getRequest().getFood().getName());
        map.put("foodLocation", d.getRequest().getFood().getLocationAddress());
        map.put("createdAt", d.getCreatedAt() != null ? d.getCreatedAt().toString() : "");
        return map;
    }
}
