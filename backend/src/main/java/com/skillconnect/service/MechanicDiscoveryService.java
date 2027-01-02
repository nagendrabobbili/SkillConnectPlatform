package com.skillconnect.service;

import com.skillconnect.dto.mechanic.MechanicDto;
import com.skillconnect.dto.review.ReviewDto;
import com.skillconnect.entity.MechanicApprovalStatus;
import com.skillconnect.entity.MechanicProfile;
import com.skillconnect.entity.MechanicVehicleCategory;
import com.skillconnect.entity.ProviderServiceCategory;
import com.skillconnect.entity.ServiceType;
import com.skillconnect.entity.VehicleCategory;
import com.skillconnect.exception.ResourceNotFoundException;
import com.skillconnect.repository.MechanicProfileRepository;
import com.skillconnect.repository.ReviewRepository;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;

@Service
public class MechanicDiscoveryService {

    private final MechanicProfileRepository mechanicProfileRepository;
    private final ReviewRepository reviewRepository;

    public MechanicDiscoveryService(MechanicProfileRepository mechanicProfileRepository,
                                    ReviewRepository reviewRepository) {
        this.mechanicProfileRepository = mechanicProfileRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public List<MechanicDto> findApprovedMechanics(VehicleCategory category,
                                                   ServiceType serviceType,
                                                   String city,
                                                   Integer minExperience,
                                                   Double minRating,
                                                   String specialization,
                                                   Boolean available,
                                                   String search) {
        Specification<MechanicProfile> spec = (root, query, cb) -> {
            if (query != null) {
                query.distinct(true);
            }
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("approvalStatus"), MechanicApprovalStatus.APPROVED));
            predicates.add(cb.isTrue(root.join("user", JoinType.INNER).get("active")));

            if (serviceType != null) {
                Join<MechanicProfile, ProviderServiceCategory> stJoin =
                        root.join("serviceTypes", JoinType.LEFT);
                if (serviceType.isVehicleRelated() && serviceType.getLinkedVehicleCategory() != null) {
                    Join<MechanicProfile, MechanicVehicleCategory> catJoin =
                            root.join("supportedCategories", JoinType.LEFT);
                    predicates.add(cb.or(
                            cb.equal(stJoin.get("serviceType"), serviceType),
                            cb.equal(catJoin.get("vehicleCategory"), serviceType.getLinkedVehicleCategory())
                    ));
                } else {
                    predicates.add(cb.equal(stJoin.get("serviceType"), serviceType));
                }
            } else if (category != null) {
                Join<MechanicProfile, MechanicVehicleCategory> catJoin =
                        root.join("supportedCategories", JoinType.INNER);
                predicates.add(cb.equal(catJoin.get("vehicleCategory"), category));
            }
            if (StringUtils.hasText(city)) {
                predicates.add(cb.like(cb.lower(root.get("city")), "%" + city.trim().toLowerCase() + "%"));
            }
            if (minExperience != null && minExperience > 0) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("experienceYears"), minExperience));
            }
            if (minRating != null && minRating > 0) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("averageRating"), minRating));
            }
            if (StringUtils.hasText(specialization)) {
                predicates.add(cb.like(cb.lower(root.get("specialization")),
                        "%" + specialization.trim().toLowerCase() + "%"));
            }
            if (available != null) {
                predicates.add(cb.equal(root.get("available"), available));
            }
            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                Predicate byName = cb.like(cb.lower(root.get("user").get("fullName")), pattern);
                Predicate byWorkshop = cb.like(cb.lower(cb.coalesce(root.get("workshopName"), "")), pattern);
                Predicate bySpec = cb.like(cb.lower(root.get("specialization")), pattern);
                Predicate byCity = cb.like(cb.lower(root.get("city")), pattern);
                predicates.add(cb.or(byName, byWorkshop, bySpec, byCity));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Sort sort = Sort.by(Sort.Order.desc("available"),
                Sort.Order.desc("averageRating"),
                Sort.Order.desc("experienceYears"));

        return mechanicProfileRepository.findAll(spec, sort).stream()
                .map(mp -> DtoMapper.toMechanicDto(mp, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public MechanicDto getPublicMechanicDetails(Long mechanicId) {
        MechanicProfile profile = mechanicProfileRepository.findByIdWithDetails(mechanicId)
                .filter(mp -> mp.getApprovalStatus() == MechanicApprovalStatus.APPROVED && mp.getUser().isActive())
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic not found or unavailable."));
        return DtoMapper.toMechanicDto(profile, false);
    }

    @Transactional(readOnly = true)
    public List<ReviewDto> getMechanicReviews(Long mechanicId) {
        mechanicProfileRepository.findByIdWithDetails(mechanicId)
                .filter(mp -> mp.getApprovalStatus() == MechanicApprovalStatus.APPROVED && mp.getUser().isActive())
                .orElseThrow(() -> new ResourceNotFoundException("Mechanic not found or unavailable."));
        return reviewRepository.findByMechanicIdWithDetails(mechanicId).stream()
                .map(DtoMapper::toReviewDto)
                .toList();
    }
}
