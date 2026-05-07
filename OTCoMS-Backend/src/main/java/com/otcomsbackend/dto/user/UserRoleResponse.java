package com.otcomsbackend.dto.user;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class UserRoleResponse {
    private Long userId;
    private String name;
    private String roleName; // COURSE_PROCTOR or CLASS_PROCTOR
}