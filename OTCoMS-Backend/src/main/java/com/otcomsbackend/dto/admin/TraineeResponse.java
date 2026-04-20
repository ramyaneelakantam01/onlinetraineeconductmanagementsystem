package com.otcomsbackend.dto.admin;

import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TraineeResponse {

    private Long traineeId;

    private String name;
    private String email;
    private String phone;
    private String status;

    private Long batchId;
    private String batchName;

    private Long courseProctorId;
    private String courseProctorName;

    private Long classProctorId;
    private String classProctorName;

    private String createdTime; // formatted date-time
}
