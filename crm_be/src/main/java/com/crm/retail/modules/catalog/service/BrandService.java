package com.crm.retail.modules.catalog.service;

import com.crm.retail.modules.catalog.dto.request.CreateBrandRequest;
import com.crm.retail.modules.catalog.dto.request.UpdateBrandRequest;
import com.crm.retail.modules.catalog.dto.request.BrandSearchRequest;
import com.crm.retail.modules.catalog.dto.response.BrandResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface BrandService {
    BrandResponse createBrand(CreateBrandRequest request);
    BrandResponse updateBrand(String id, UpdateBrandRequest request);
    BrandResponse getBrandById(String id);
    List<BrandResponse> getAllBrands();
    Page<BrandResponse> searchBrands(BrandSearchRequest request);
    void softDeleteBrand(String id);
    BrandResponse restoreBrand(String id);
}
