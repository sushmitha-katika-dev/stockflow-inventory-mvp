package com.stockflow.repository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.time.temporal.ChronoUnit;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.stockflow.entity.Organization;

import jakarta.persistence.EntityManager;

@SpringBootTest
@Transactional
class OrganizationRepositoryTest {

	@Autowired
	private OrganizationRepository organizationRepository;

	@Autowired
	private EntityManager entityManager;

	@Test
	void saveAndFindOrganizationPersistsToPostgres() {
		Organization org = new Organization("Acme Inventory");

		Organization saved = organizationRepository.saveAndFlush(org);
		entityManager.clear();

		assertThat(saved.getId()).isNotNull();
		assertThat(saved.getCreatedAt()).isNotNull();

		Optional<Organization> found = organizationRepository.findById(saved.getId());
		assertThat(found).isPresent();
		assertThat(found.get().getName()).isEqualTo("Acme Inventory");
		assertThat(found.get().getCreatedAt()).isCloseTo(saved.getCreatedAt(), within(1, ChronoUnit.MICROS));
	}

}

