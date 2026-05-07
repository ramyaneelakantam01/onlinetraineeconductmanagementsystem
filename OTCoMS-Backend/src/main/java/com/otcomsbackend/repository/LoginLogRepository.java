package com.otcomsbackend.repository;

import com.otcomsbackend.entity.LoginLog;
import com.otcomsbackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LoginLogRepository extends JpaRepository<LoginLog, Long> {
    Optional<LoginLog> findTopByUserAndActiveOrderByLoginTimeDesc(User user, boolean active);
}