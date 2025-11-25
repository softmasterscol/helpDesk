// src/context/OrgContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getOrganizationById } from '../services/organizationService';

const OrgContext = createContext();

export const useOrg = () => {
  return useContext(OrgContext);
};

export const OrgProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [orgData, setOrgData] = useState(null);
  const [loadingOrg, setLoadingOrg] = useState(true);

  const fetchOrgData = useCallback(async (silent = false) => {
    if (currentUser && currentUser.orgId) {
      if (!silent) {
        setLoadingOrg(true);
      }
      try {
        const data = await getOrganizationById(currentUser.orgId);
        setOrgData(data);
        console.log("Organización cargada:", data);
      } catch (error) {
        console.error("Error al cargar la organización", error);
        setOrgData(null);
      } finally {
        if (!silent) {
          setLoadingOrg(false);
        }
      }
    } else {
      console.log("Usuario sin orgId, limpiando datos de organización");
      setOrgData(null);
      setLoadingOrg(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchOrgData(false);
  }, [fetchOrgData]);

  const refetchOrgDataSilent = useCallback(() => {
    fetchOrgData(true);
  }, [fetchOrgData]);

  const value = {
    orgData,
    loadingOrg,
    refetchOrgDataSilent,
    branding: orgData?.branding || null,
    updateBranding: async (newBranding) => {
      setOrgData(prev => ({
        ...prev,
        branding: newBranding
      }));
      await fetchOrgData(true);
    }
  };

  return (
    <OrgContext.Provider value={value}>
      {children}
    </OrgContext.Provider>
  );
};