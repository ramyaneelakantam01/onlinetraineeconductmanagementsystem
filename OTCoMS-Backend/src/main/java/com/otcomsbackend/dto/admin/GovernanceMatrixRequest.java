package com.otcomsbackend.dto.admin;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class GovernanceMatrixRequest {

    @NotNull
    private Long categoryId;

    @NotNull
    @Min(1)
    private Integer repeatedCount;

    @Size(max = 150)
    private String penaltyType;

    @Size(max = 150)
    private String memo;

    @Size(max = 150)
    private String showcause;

    @Size(max = 150)
    private String counselling;

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public Integer getRepeatedCount() {
        return repeatedCount;
    }

    public void setRepeatedCount(Integer repeatedCount) {
        this.repeatedCount = repeatedCount;
    }

    public String getPenaltyType() {
        return penaltyType;
    }

    public void setPenaltyType(String penaltyType) {
        this.penaltyType = penaltyType;
    }

    public String getMemo() {
        return memo;
    }

    public void setMemo(String memo) {
        this.memo = memo;
    }

    public String getShowcause() {
        return showcause;
    }

    public void setShowcause(String showcause) {
        this.showcause = showcause;
    }

    public String getCounselling() {
        return counselling;
    }

    public void setCounselling(String counselling) {
        this.counselling = counselling;
    }
}
