package com.otcomsbackend.repository;

import com.otcomsbackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Modifying
    @Query(value = "DELETE FROM user_roles WHERE user_id = :userId", nativeQuery = true)
    void deleteUserRoles(Long userId);

    @Query("SELECT u FROM User u JOIN u.roles r WHERE r.roleName = :roleName AND u.status = 'ACTIVE'")
    List<User> findUsersByRole(String roleName);

    // Convenience finder to get users for a specific status (e.g., ACTIVE,
    // INACTIVE)
    @org.springframework.data.jpa.repository.Query("SELECT u FROM User u WHERE u.status = :status")
    java.util.List<User> findAllByStatus(@org.springframework.data.repository.query.Param("status") String status);

    // Pageable version for pagination support
    @org.springframework.data.jpa.repository.Query("SELECT u FROM User u WHERE u.status = :status")
    org.springframework.data.domain.Page<User> findAllByStatus(
            @org.springframework.data.repository.query.Param("status") String status,
            org.springframework.data.domain.Pageable pageable);

}