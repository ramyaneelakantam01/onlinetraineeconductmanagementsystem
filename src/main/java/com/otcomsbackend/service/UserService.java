package com.otcomsbackend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.otcomsbackend.dto.admin.CreateUserRequest;
import com.otcomsbackend.dto.admin.UpdateUserRequest;
import com.otcomsbackend.dto.user.UserRoleResponse;
import com.otcomsbackend.entity.Role;
import com.otcomsbackend.entity.User;
import com.otcomsbackend.entity.UserAuditLog;
import com.otcomsbackend.exception.BadRequestException;
import com.otcomsbackend.exception.NotFoundException;
import com.otcomsbackend.repository.RoleRepository;
import com.otcomsbackend.repository.UserAuditLogRepository;
import com.otcomsbackend.repository.UserRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    @PersistenceContext
    private EntityManager entityManager;

    private final UserRepository userRepo;
    private final RoleRepository roleRepo;
    private final UserAuditLogRepository userAuditRepo;
    private final PasswordEncoder passwordEncoder;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            e.printStackTrace(); // show real error
            throw new RuntimeException("JSON serialization failed", e);
        }
    }

    private Map<String, Object> userSnapshot(User u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("userId", u.getUserId());
        map.put("name", u.getName());
        map.put("email", u.getEmail());
        map.put("phone", u.getPhone());
        map.put("status", u.getStatus());

        // Extract only role names (not full Role entity)
        map.put("roles", u.getRoles()
                .stream()
                .map(Role::getRoleName)
                .toList());

        return map;
    }

    private User getAdmin(Long adminId) {
        return userRepo.findById(adminId)
                .orElseThrow(() -> new NotFoundException("Admin not found: " + adminId));
    }

    @Transactional
    public User createUser(CreateUserRequest req, Long adminId, String ip) {

        String email = req.getEmail().trim().toLowerCase();

        if (userRepo.existsByEmail(email)) {
            throw new BadRequestException("Email already used");
        }

        Set<Role> roles = req.getRoleNames().stream()
                .map(name -> roleRepo.findByRoleName(name.trim().toUpperCase())
                        .orElseThrow(() -> new NotFoundException("Role not found: " + name)))
                .collect(Collectors.toSet());

        User user = User.builder()
                .name(req.getName())
                .email(email)
                .phone(req.getPhone())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .status("ACTIVE")
                .roles(roles)
                .build();

        User saved = userRepo.save(user);

        // -------- AUDIT LOG --------
        userAuditRepo.save(UserAuditLog.builder()
                .user(saved)
                .updatedBy(getAdmin(adminId))
                .action("CREATE")
                .oldData(null)
                .newData(toJson(userSnapshot(saved)))
                .ipAddress(ip)
                .build());

        return saved;
    }

    @Transactional
    public User updateUser(Long userId, UpdateUserRequest req, Long adminId, String ip) {

        User existing = userRepo.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        String oldSnapshot = toJson(userSnapshot(existing));

        existing.setName(req.getName());
        existing.setPhone(req.getPhone());
        existing.setStatus(req.getStatus());

        if (req.getRoleNames() != null) {
            Set<Role> updatedRoles = req.getRoleNames().stream()
                    .map(r -> roleRepo.findByRoleName(r.trim().toUpperCase())
                            .orElseThrow(() -> new NotFoundException("Role not found: " + r)))
                    .collect(Collectors.toSet());

            existing.setRoles(updatedRoles);
        }

        User saved = userRepo.save(existing);

        // -------- AUDIT LOG --------
        userAuditRepo.save(UserAuditLog.builder()
                .user(saved)
                .updatedBy(getAdmin(adminId))
                .action("UPDATE")
                .oldData(oldSnapshot)
                .newData(toJson(userSnapshot(saved)))
                .ipAddress(ip)
                .build());

        return saved;
    }

    @Transactional
    public void deleteUser(Long userId, Long adminId, String ip) {

        User existing = userRepo.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        String oldSnapshot = toJson(userSnapshot(existing));

        // 🔥 Soft delete: simply mark inactive
        existing.setStatus("INACTIVE");

        User saved = userRepo.save(existing);

        // -------- AUDIT LOG --------
        userAuditRepo.save(UserAuditLog.builder()
                .user(saved)
                .updatedBy(getAdmin(adminId))
                .action("DEACTIVATE")
                .oldData(oldSnapshot)
                .newData(toJson(userSnapshot(saved)))
                .ipAddress(ip)
                .build());
    }

    public User getUser(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    public User getLoggedInUser(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("User not found"));
    }

    public List<User> getAllUsers() {
        // Only return active users by default
        return userRepo.findAllByStatus("ACTIVE");
    }

    // PAGINATION
    public com.otcomsbackend.payload.PaginatedResponse<User> getAllUsers(int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                Math.max(0, page), Math.max(1, size), org.springframework.data.domain.Sort.by("userId").ascending());

        org.springframework.data.domain.Page<User> results = userRepo.findAllByStatus("ACTIVE", pageable);

        return new com.otcomsbackend.payload.PaginatedResponse<>(
                results.getNumber(),
                results.getSize(),
                results.getTotalElements(),
                results.getTotalPages(),
                results.getContent());
    }

    public List<UserRoleResponse> getUsersByRole(String roleName) {

        return userRepo.findUsersByRole(roleName).stream()
                .map(u -> new UserRoleResponse(
                        u.getUserId(),
                        u.getName(),
                        roleName))
                .toList();
    }

    public List<UserRoleResponse> getCourseProctors() {
        return getUsersByRole("COURSE_PROCTOR");
    }

    public List<UserRoleResponse> getClassProctors() {
        return getUsersByRole("CLASS_PROCTOR");
    }

}