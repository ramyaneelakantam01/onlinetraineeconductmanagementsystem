package com.otcomsbackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.otcomsbackend.entity.UserAuditLog;

public interface UserAuditLogRepository extends JpaRepository<UserAuditLog, Long> {

}