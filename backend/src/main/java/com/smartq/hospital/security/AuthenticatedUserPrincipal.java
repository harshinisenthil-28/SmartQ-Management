package com.smartq.hospital.security;

import com.smartq.hospital.model.enums.Role;

public record AuthenticatedUserPrincipal(
    String userId,
    String profileId,
    String email,
    Role role
) {}
