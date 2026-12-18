package com.ztcos.auth.dto;

import com.ztcos.user.AppUser;

public record UserDto(Long id, String username, String displayName, String role) {

    public static UserDto from(AppUser user) {
        return new UserDto(user.getId(), user.getUsername(), user.getDisplayName(), user.getRole());
    }
}
