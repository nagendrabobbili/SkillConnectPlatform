package com.skillconnect.security;

import com.skillconnect.entity.User;
import com.skillconnect.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
        User user = (identifier != null && identifier.contains("@"))
                ? userRepository.findByEmailIgnoreCase(identifier.trim())
                        .orElseThrow(() -> new UsernameNotFoundException("User not found: " + identifier))
                : userRepository.findByPhone(identifier != null ? identifier.trim() : "")
                        .orElseThrow(() -> new UsernameNotFoundException("User not found: " + identifier));
        return new CustomUserPrincipal(user);
    }
}
