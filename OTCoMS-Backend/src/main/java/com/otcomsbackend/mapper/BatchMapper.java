package com.otcomsbackend.mapper;

import com.otcomsbackend.dto.batch.BatchRequest;
import com.otcomsbackend.dto.batch.BatchResponse;
import com.otcomsbackend.entity.Batch;
import com.otcomsbackend.entity.User;

public class BatchMapper {

    public static Batch toEntity(BatchRequest req, User courseProctor, User classProctor) {
        return Batch.builder()
                .batchName(req.getBatchName())
                .course(req.getCourse())
                .courseProctor(courseProctor)
                .classProctor(classProctor)
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .build();
    }

    public static void updateEntity(Batch batch, BatchRequest req, User courseProctor, User classProctor) {
        batch.setBatchName(req.getBatchName());
        batch.setCourse(req.getCourse());
        batch.setCourseProctor(courseProctor);
        batch.setClassProctor(classProctor);
        batch.setStartDate(req.getStartDate());
        batch.setEndDate(req.getEndDate());
    }

    public static BatchResponse toResponse(Batch b) {
        return BatchResponse.builder()
                .batchId(b.getBatchId())
                .batchName(b.getBatchName())
                .course(b.getCourse())
                .courseProctorId(b.getCourseProctor().getUserId())
                .courseProctorName(b.getCourseProctor().getName())
                .classProctorId(b.getClassProctor() != null ? b.getClassProctor().getUserId() : null)
                .classProctorName(b.getClassProctor() != null ? b.getClassProctor().getName() : null)
                .startDate(b.getStartDate())
                .endDate(b.getEndDate())
                .createdAt(b.getCreatedTime())
                // .updatedAt(b.getUpdatedTime())
                .build();
    }
}