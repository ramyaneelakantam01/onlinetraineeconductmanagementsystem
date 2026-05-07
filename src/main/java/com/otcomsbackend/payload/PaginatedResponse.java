package com.otcomsbackend.payload;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaginatedResponse<T> {
    private int page;
    private int size;
    private long totalItems;
    private int totalPages;
    private List<T> items;
}
