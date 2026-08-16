package com.opticflow.identity;

public enum MedicalRank {
    MEDICAL_OFFICER(10, false),
    ASSOCIATE_CONSULTANT(20, false),
    CONSULTANT(30, true),
    SENIOR_CONSULTANT(40, true),
    HEAD_OF_DEPARTMENT(50, true);

    private final int authorityLevel;
    private final boolean defaultSignOffAuthority;

    MedicalRank(int authorityLevel, boolean defaultSignOffAuthority) {
        this.authorityLevel = authorityLevel;
        this.defaultSignOffAuthority = defaultSignOffAuthority;
    }

    public int authorityLevel() {
        return authorityLevel;
    }

    public boolean hasDefaultSignOffAuthority() {
        return defaultSignOffAuthority;
    }

    public boolean meetsOrExceeds(MedicalRank requiredRank) {
        return authorityLevel >= requiredRank.authorityLevel;
    }
}
