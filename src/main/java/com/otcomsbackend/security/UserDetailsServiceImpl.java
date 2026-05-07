package com.otcomsbackend.security;

import com.otcomsbackend.entity.Role;
import com.otcomsbackend.entity.User;
import com.otcomsbackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

        private final UserRepository userRepo;

        @Override
        public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {

                User user = userRepo.findByEmail(email.toLowerCase().trim())
                                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

                // convert ALL user roles into Spring Security authorities
                Set<SimpleGrantedAuthority> authorities = user.getRoles().stream()
                                .map(Role::getRoleName)
                                .map(String::toUpperCase)
                                .map(roleName -> roleName.startsWith("ROLE_") ? roleName : "ROLE_" + roleName)
                                .map(SimpleGrantedAuthority::new)
                                .collect(Collectors.toSet());
                System.out.println("User " + email + " has authorities: " + authorities);
                return new org.springframework.security.core.userdetails.User(
                                user.getEmail(),
                                user.getPasswordHash(),
                                authorities);
        }
}